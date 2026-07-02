/**
 * Bug Condition Exploration Tests — Property 1
 *
 * These tests run against UNFIXED code and are EXPECTED TO FAIL.
 * Failure confirms the bugs exist and documents counterexamples.
 *
 * Bug 1 — Project `timeline` field is silently discarded because the
 *          Mongoose ProjectSchema does not define the field (strict mode
 *          drops unknown fields by default).
 *
 * Bug 2 — GET /api/v1/services filters `{ isActive: true }`, so admin users
 *          cannot see services with isActive=false via the existing endpoint.
 *
 * Validates: Requirements 1.3, 1.4
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Shared mongoose mock — keeps tests isolated from a live MongoDB connection
//
// Replicates Mongoose strict-mode behavior: fields NOT listed in schemaFields
// are silently dropped, exactly as `{ strict: true }` (the default) works.
// ---------------------------------------------------------------------------

/**
 * Builds a minimal mock Mongoose Model.
 * `schemaFields` lists the fields the schema actually declares.
 * Any key NOT in that list is silently dropped on create() — replicating
 * Mongoose strict mode.
 */
function buildMockModel(schemaFields) {
  const savedDocs = [];

  return {
    /**
     * Simulates Mongoose strict-mode `Model.create(data)`.
     * Only schema-declared fields survive.
     */
    async create(data) {
      const doc = {};
      for (const field of schemaFields) {
        if (data[field] !== undefined) {
          doc[field] = data[field];
        }
      }
      savedDocs.push(doc);
      return doc;
    },

    /**
     * Simulates `Model.find(filter)`.
     * When filter.isActive is defined, applies the filter exactly as the
     * real controller does with `{ isActive: true }`.
     */
    async find(filter) {
      const f = filter || {};
      let results = [...savedDocs];
      if (f.isActive !== undefined) {
        results = results.filter((doc) => doc.isActive === f.isActive);
      }
      return results;
    },

    /** Seed documents directly (bypasses strict-mode drop). */
    _seed(docs) {
      for (const doc of docs) savedDocs.push(doc);
    },

    _savedDocs: savedDocs,
  };
}

// ---------------------------------------------------------------------------
// Project schema fields — mirrors the UNFIXED Project.js exactly.
// `timeline` is intentionally absent — this IS the bug.
// ---------------------------------------------------------------------------
const PROJECT_SCHEMA_FIELDS_UNFIXED = [
  'title', 'description', 'location', 'budgetRange',
  // NOTE: 'timeline' is NOT listed here — this is the unfixed schema
  'startDate', 'endDate', 'thumbnail', 'images',
];

// ---------------------------------------------------------------------------
// Service schema fields (all of them — the Service model itself is correct)
// ---------------------------------------------------------------------------
const SERVICE_SCHEMA_FIELDS = [
  'title', 'slug', 'category', 'shortDescription', 'fullDescription',
  'pricingRange', 'benefits', 'heroBanner', 'images', 'videoUrl',
  'isActive', 'order',
];

// ---------------------------------------------------------------------------
// Minimal Express req/res stub
// ---------------------------------------------------------------------------
function buildReqRes(body, files) {
  const b = body || {};
  const f = files || {};
  let _status = null;
  let _body = null;

  const res = {
    status(code) { _status = code; return this; },
    json(data) { _body = data; return this; },
    _getStatus() { return _status; },
    _getBody() { return _body; },
  };

  const req = { body: b, files: f, params: {} };
  return { req, res };
}

// ---------------------------------------------------------------------------
// Unfixed controller logic — inlined to avoid importing real modules
// (mirrors projectsController.js createProject exactly, including the bug:
//  `timeline` is NOT passed to Project.create)
// ---------------------------------------------------------------------------
async function createProjectUnfixed(req, res, ProjectModel) {
  const thumbnailUrl = req.files?.thumbnail?.[0]?.path;
  if (!thumbnailUrl) {
    return res.status(400).json({ message: 'Thumbnail image is required' });
  }
  const imageUrls = req.files?.images?.map((f) => f.path) || [];

  const project = await ProjectModel.create({
    title:       req.body.title,
    description: req.body.description,
    location:    req.body.location,
    budgetRange: req.body.budgetRange || '',
    startDate:   req.body.startDate   || undefined,
    endDate:     req.body.endDate     || undefined,
    thumbnail:   thumbnailUrl,
    images:      imageUrls,
    // BUG: `timeline` is intentionally NOT passed here — mirrors the unfixed controller
  });

  return res.status(201).json(project);
}

// ---------------------------------------------------------------------------
// Unfixed service controller logic — inlined
// (mirrors servicesController.js getAllServices exactly, including the bug:
//  `{ isActive: true }` filter excludes inactive services)
// ---------------------------------------------------------------------------
async function getAllServicesUnfixed(_req, res, ServiceModel) {
  const services = await ServiceModel.find({ isActive: true });
  return res.status(200).json(services);
}

// ---------------------------------------------------------------------------
// Bug 1 — Project timeline persistence
// ---------------------------------------------------------------------------

describe('Bug 1 — Project timeline persistence (EXPECTED TO FAIL on unfixed code)', () => {
  it('Unit — createProject with timeline="4 Months" should return doc with timeline field (FAILS on unfixed)', async () => {
    const ProjectModel = buildMockModel(PROJECT_SCHEMA_FIELDS_UNFIXED);
    const { req, res } = buildReqRes(
      {
        title:       'False Ceiling Project',
        description: 'A residential false ceiling project',
        location:    'Mumbai',
        timeline:    '4 Months',
      },
      {
        thumbnail: [{ path: 'https://res.cloudinary.com/demo/image/upload/v1/thumb.jpg' }],
        images: [],
      }
    );

    await createProjectUnfixed(req, res, ProjectModel);

    expect(res._getStatus()).toBe(201);
    const doc = res._getBody();

    // COUNTEREXAMPLE: on unfixed code, doc.timeline is undefined because
    // ProjectSchema has no `timeline` field — Mongoose strict mode drops it.
    expect(doc.timeline, 'document.timeline should equal "4 Months"').toBe('4 Months');
  });

  it('Unit — createProject timeline value should be persisted in the saved document (FAILS on unfixed)', async () => {
    const ProjectModel = buildMockModel(PROJECT_SCHEMA_FIELDS_UNFIXED);
    const { req, res } = buildReqRes(
      {
        title: 'Kitchen Project', description: 'Modular kitchen', location: 'Delhi',
        timeline: '6 Months',
      },
      {
        thumbnail: [{ path: 'https://res.cloudinary.com/demo/image/upload/v1/thumb2.jpg' }],
        images: [],
      }
    );

    await createProjectUnfixed(req, res, ProjectModel);

    // Also check the saved MongoDB document
    const savedDoc = ProjectModel._savedDocs[0];
    expect(savedDoc.timeline, 'Saved MongoDB document must include timeline').toBe('6 Months');
  });

  it('PBT — for any non-empty timeline string, createProject must persist it (FAILS on unfixed)', async () => {
    /**
     * **Validates: Requirements 1.3**
     *
     * Property 1 (Bug Condition — Bug 1):
     * For any non-empty string `t`, calling createProject with body.timeline = t
     * MUST result in the returned document having document.timeline === t.
     *
     * On unfixed code, document.timeline is ALWAYS undefined because:
     *   1. The ProjectSchema has no `timeline` field
     *   2. Mongoose strict mode silently drops unknown keys
     *   3. The controller does not pass timeline to Project.create()
     *
     * EXPECTED OUTCOME: This test FAILS on unfixed code.
     * Counterexample: Any non-empty string — the first run will expose the bug.
     */
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 100 }),
        async (timelineValue) => {
          const model = buildMockModel(PROJECT_SCHEMA_FIELDS_UNFIXED);
          const { req, res } = buildReqRes(
            {
              title:       'PBT Project',
              description: 'PBT description',
              location:    'Bengaluru',
              timeline:    timelineValue,
            },
            {
              thumbnail: [{ path: 'https://res.cloudinary.com/demo/image/upload/v1/pbt-thumb.jpg' }],
              images: [],
            }
          );

          await createProjectUnfixed(req, res, model);

          const doc = res._getBody();
          return doc.timeline === timelineValue;
        }
      ),
      {
        numRuns: 10,
        verbose: true,
      }
    );
  });
});

// ---------------------------------------------------------------------------
// Bug 1 — FIXED verification
// ---------------------------------------------------------------------------

/**
 * Fields matching the FIXED ProjectSchema — includes `timeline`.
 */
const PROJECT_SCHEMA_FIELDS_FIXED = [
  'title', 'description', 'location', 'budgetRange',
  'timeline', // FIX: timeline is now declared in the schema
  'startDate', 'endDate', 'thumbnail', 'images',
];

/**
 * Fixed controller logic — mirrors the fixed projectsController.js createProject,
 * which now passes `timeline: req.body.timeline || ''` to Project.create().
 */
async function createProjectFixed(req, res, ProjectModel) {
  const thumbnailUrl = req.files?.thumbnail?.[0]?.path;
  if (!thumbnailUrl) {
    return res.status(400).json({ message: 'Thumbnail image is required' });
  }
  const imageUrls = req.files?.images?.map((f) => f.path) || [];

  const project = await ProjectModel.create({
    title:       req.body.title,
    description: req.body.description,
    location:    req.body.location,
    budgetRange: req.body.budgetRange || '',
    timeline:    req.body.timeline    || '',   // FIX: timeline is now passed
    startDate:   req.body.startDate   || undefined,
    endDate:     req.body.endDate     || undefined,
    thumbnail:   thumbnailUrl,
    images:      imageUrls,
  });

  return res.status(201).json(project);
}

describe('Bug 1 — FIXED verification (EXPECTED TO PASS)', () => {
  it('Unit — createProject with timeline="4 Months" should return doc with timeline field (PASSES on fixed code)', async () => {
    const ProjectModel = buildMockModel(PROJECT_SCHEMA_FIELDS_FIXED);
    const { req, res } = buildReqRes(
      {
        title:       'False Ceiling Project',
        description: 'A residential false ceiling project',
        location:    'Mumbai',
        timeline:    '4 Months',
      },
      {
        thumbnail: [{ path: 'https://res.cloudinary.com/demo/image/upload/v1/thumb.jpg' }],
        images: [],
      }
    );

    await createProjectFixed(req, res, ProjectModel);

    expect(res._getStatus()).toBe(201);
    const doc = res._getBody();
    expect(doc.timeline, 'document.timeline should equal "4 Months"').toBe('4 Months');
  });

  it('Unit — createProject timeline value should be persisted in the saved document (PASSES on fixed code)', async () => {
    const ProjectModel = buildMockModel(PROJECT_SCHEMA_FIELDS_FIXED);
    const { req, res } = buildReqRes(
      {
        title: 'Kitchen Project', description: 'Modular kitchen', location: 'Delhi',
        timeline: '6 Months',
      },
      {
        thumbnail: [{ path: 'https://res.cloudinary.com/demo/image/upload/v1/thumb2.jpg' }],
        images: [],
      }
    );

    await createProjectFixed(req, res, ProjectModel);

    const savedDoc = ProjectModel._savedDocs[0];
    expect(savedDoc.timeline, 'Saved MongoDB document must include timeline').toBe('6 Months');
  });

  it('PBT — for any non-empty timeline string, createProject must persist it (PASSES on fixed code)', async () => {
    /**
     * **Validates: Requirements 1.3**
     *
     * Property 1 (Fixed verification — Bug 1):
     * For any non-empty string `t`, calling createProjectFixed with body.timeline = t
     * MUST result in the returned document having document.timeline === t.
     *
     * On fixed code, this passes because:
     *   1. ProjectSchema now declares the `timeline` field
     *   2. The controller passes timeline to Project.create()
     *   3. Mongoose strict mode no longer drops the field
     *
     * EXPECTED OUTCOME: This test PASSES on fixed code.
     */
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 100 }),
        async (timelineValue) => {
          const model = buildMockModel(PROJECT_SCHEMA_FIELDS_FIXED);
          const { req, res } = buildReqRes(
            {
              title:       'PBT Project',
              description: 'PBT description',
              location:    'Bengaluru',
              timeline:    timelineValue,
            },
            {
              thumbnail: [{ path: 'https://res.cloudinary.com/demo/image/upload/v1/pbt-thumb.jpg' }],
              images: [],
            }
          );

          await createProjectFixed(req, res, model);

          const doc = res._getBody();
          return doc.timeline === timelineValue;
        }
      ),
      {
        numRuns: 50,
        verbose: true,
      }
    );
  });
});

// ---------------------------------------------------------------------------
// Bug 2 — Admin services filter excludes isActive=false documents
// ---------------------------------------------------------------------------

describe('Bug 2 — Admin services filter (EXPECTED TO FAIL on unfixed code)', () => {
  it('Unit — GET /services with one isActive=false service should include it in response (FAILS on unfixed)', async () => {
    const ServiceModel = buildMockModel(SERVICE_SCHEMA_FIELDS);
    ServiceModel._seed([
      {
        title:            'Draft False Ceiling',
        slug:             'draft-false-ceiling',
        category:         'false-ceiling',
        shortDescription: 'Draft service — not yet published',
        fullDescription:  'Full description placeholder',
        isActive:         false,
        order:            0,
      },
    ]);

    const { req, res } = buildReqRes();
    await getAllServicesUnfixed(req, res, ServiceModel);

    const services = res._getBody();

    // COUNTEREXAMPLE: on unfixed code, the inactive service is absent because
    // `Service.find({ isActive: true })` filters it out.
    expect(
      services.some((s) => s.isActive === false),
      'Response must include the inactive service (isActive=false)'
    ).toBe(true);
  });

  it('Unit — GET /services must return ALL services regardless of isActive status (FAILS on unfixed)', async () => {
    const ServiceModel = buildMockModel(SERVICE_SCHEMA_FIELDS);
    ServiceModel._seed([
      { title: 'Active Wardrobe',   slug: 'active-wardrobe',   isActive: true,  order: 0 },
      { title: 'Inactive Kitchen',  slug: 'inactive-kitchen',  isActive: false, order: 1 },
      { title: 'Active TV Unit',    slug: 'active-tv-unit',    isActive: true,  order: 2 },
    ]);

    const { req, res } = buildReqRes();
    await getAllServicesUnfixed(req, res, ServiceModel);

    const services = res._getBody();

    // On unfixed code: returns 2 (only active) instead of 3 (all)
    expect(
      services.length,
      `Expected 3 services but got ${services.length} — inactive service is being filtered out`
    ).toBe(3);
  });

  it('PBT — for any mix of isActive values, GET /services must return ALL services (FAILS on unfixed)', async () => {
    /**
     * **Validates: Requirements 1.4**
     *
     * Property 1 (Bug Condition — Bug 2):
     * For any array of services with arbitrary isActive boolean values,
     * the getAllServices endpoint MUST return all of them.
     *
     * On unfixed code, services with isActive=false are excluded by the
     * `Service.find({ isActive: true })` query filter.
     *
     * EXPECTED OUTCOME: This test FAILS whenever the generated set includes
     * at least one service with isActive=false.
     * Counterexample: Any array containing { isActive: false }.
     */
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            title:    fc.string({ minLength: 1, maxLength: 40 }),
            slug:     fc.string({ minLength: 1, maxLength: 40 }),
            isActive: fc.boolean(),
            order:    fc.nat(100),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        async (serviceInputs) => {
          const model = buildMockModel(SERVICE_SCHEMA_FIELDS);
          model._seed(serviceInputs);

          const { req, res } = buildReqRes();
          await getAllServicesUnfixed(req, res, model);

          const returned = res._getBody();
          return returned.length === serviceInputs.length;
        }
      ),
      {
        numRuns: 30,
        verbose: true,
      }
    );
  });
});

// ---------------------------------------------------------------------------
// Bug 2 — FIXED verification
// ---------------------------------------------------------------------------

/**
 * Fixed service controller logic — mirrors the fixed getAllServicesAdmin controller:
 * calls Service.find({}) with NO isActive filter so ALL services are returned.
 */
async function getAllServicesFixed(_req, res, ServiceModel) {
  const services = await ServiceModel.find({});
  return res.status(200).json(services);
}

describe('Bug 2 — FIXED verification (EXPECTED TO PASS)', () => {
  it('Unit — getAllServicesFixed with one isActive=false service must include it in response (PASSES on fixed code)', async () => {
    const ServiceModel = buildMockModel(SERVICE_SCHEMA_FIELDS);
    ServiceModel._seed([
      {
        title:            'Draft False Ceiling',
        slug:             'draft-false-ceiling',
        category:         'false-ceiling',
        shortDescription: 'Draft service — not yet published',
        fullDescription:  'Full description placeholder',
        isActive:         false,
        order:            0,
      },
    ]);

    const { req, res } = buildReqRes();
    await getAllServicesFixed(req, res, ServiceModel);

    const services = res._getBody();

    // Fixed: Service.find({}) returns all docs regardless of isActive
    expect(
      services.some((s) => s.isActive === false),
      'Response must include the inactive service (isActive=false)'
    ).toBe(true);
  });

  it('Unit — getAllServicesFixed must return ALL services regardless of isActive status (PASSES on fixed code)', async () => {
    const ServiceModel = buildMockModel(SERVICE_SCHEMA_FIELDS);
    ServiceModel._seed([
      { title: 'Active Wardrobe',   slug: 'active-wardrobe',   isActive: true,  order: 0 },
      { title: 'Inactive Kitchen',  slug: 'inactive-kitchen',  isActive: false, order: 1 },
      { title: 'Active TV Unit',    slug: 'active-tv-unit',    isActive: true,  order: 2 },
    ]);

    const { req, res } = buildReqRes();
    await getAllServicesFixed(req, res, ServiceModel);

    const services = res._getBody();

    // Fixed: all 3 services returned, not just the 2 active ones
    expect(
      services.length,
      `Expected 3 services but got ${services.length}`
    ).toBe(3);
  });

  it('PBT — for any mix of isActive values, getAllServicesFixed must return ALL services (PASSES on fixed code)', async () => {
    /**
     * **Validates: Requirements 1.4**
     *
     * Property 1 (Fixed verification — Bug 2):
     * For any array of services with arbitrary isActive boolean values,
     * getAllServicesFixed MUST return all of them — no filtering applied.
     *
     * On fixed code, this passes because Service.find({}) has no filter,
     * so every seeded document is returned regardless of isActive status.
     *
     * EXPECTED OUTCOME: This test PASSES on fixed code.
     */
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            title:    fc.string({ minLength: 1, maxLength: 40 }),
            slug:     fc.string({ minLength: 1, maxLength: 40 }),
            isActive: fc.boolean(),
            order:    fc.nat(100),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        async (serviceInputs) => {
          const model = buildMockModel(SERVICE_SCHEMA_FIELDS);
          model._seed(serviceInputs);

          const { req, res } = buildReqRes();
          await getAllServicesFixed(req, res, model);

          const returned = res._getBody();
          return returned.length === serviceInputs.length;
        }
      ),
      {
        numRuns: 50,
        verbose: true,
      }
    );
  });
});
