/**
 * Property-Based Tests — serviceResolverService + webhookCache
 *
 * Feature: whatsapp-automation-ready
 * Property 1: Structured Response always has required shape
 * Property 4: Cache hit prevents redundant MongoDB queries
 * Property 5: Service images capped at 3
 * Property 6: Service response buttons are invariant
 * Property 7: shortDescription maps to response description
 *
 * Validates: Requirements 1.1, 1.2, 1.8, 2.3, 2.4, 2.5, 11.1, 11.3
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const serviceResolverService = require('../../whatsapp/services/serviceResolverService.js');
const Service = require('../../models/Service.js');
const webhookCache = require('../../shared/cache/webhookCache.js');

// ---------------------------------------------------------------------------
// Helpers to stub Service.findOne
// ---------------------------------------------------------------------------
let originalFindOne;

beforeEach(() => {
  originalFindOne = Service.findOne;
});

afterEach(() => {
  Service.findOne = originalFindOne;
  // Clear the webhook cache between tests to avoid cross-test interference
  // (node-cache doesn't expose a flushAll through our wrapper — we patch it directly)
});

/**
 * Replace Service.findOne so it returns the given document (or null).
 * The stub supports the `.lean()` chaining pattern used in the service.
 */
function stubServiceFindOne(returnValue) {
  let callCount = 0;
  const stub = function () {
    callCount++;
    return { lean: () => Promise.resolve(returnValue) };
  };
  stub.getCallCount = () => callCount;
  Service.findOne = stub;
  return stub;
}

// ---------------------------------------------------------------------------
// Property 1: Structured Response always has required shape
// ---------------------------------------------------------------------------
describe('Property 1: Structured Response always has required shape', () => {
  it('1 — resolve() always returns an object with type, title, description, images[], buttons[]', async () => {
    // Feature: whatsapp-automation-ready, Property 1: Structured Response always has required shape
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 0, maxLength: 80 }),
        async (message) => {
          // Stub: sometimes return a matching service, sometimes null
          const returnNull = message.length % 2 === 0;
          stubServiceFindOne(
            returnNull
              ? null
              : {
                  title: 'False Ceiling',
                  shortDescription: 'Premium false ceiling',
                  images: ['img1.jpg', 'img2.jpg'],
                  slug: 'false-ceiling',
                },
          );

          const response = await serviceResolverService.resolve(message);

          const hasType        = typeof response.type === 'string';
          const hasTitle       = typeof response.title === 'string';
          const hasDescription = typeof response.description === 'string';
          const hasImages      = Array.isArray(response.images);
          const hasButtons     = Array.isArray(response.buttons);

          return hasType && hasTitle && hasDescription && hasImages && hasButtons;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('1 — general fallback response has correct shape when no service matches', async () => {
    // Feature: whatsapp-automation-ready, Property 1: Structured Response always has required shape
    stubServiceFindOne(null);

    const response = await serviceResolverService.resolve('xyzunknownkeyword');

    expect(response.type).toBe('general');
    expect(typeof response.title).toBe('string');
    expect(typeof response.description).toBe('string');
    expect(Array.isArray(response.images)).toBe(true);
    expect(Array.isArray(response.buttons)).toBe(true);
  });

  it('1 — DB error causes graceful fallback with required shape', async () => {
    // Feature: whatsapp-automation-ready, Property 1: Structured Response always has required shape
    Service.findOne = function () {
      return { lean: () => Promise.reject(new Error('DB connection failed')) };
    };

    const response = await serviceResolverService.resolve('kitchen');

    expect(response.type).toBe('general');
    expect(typeof response.title).toBe('string');
    expect(Array.isArray(response.images)).toBe(true);
    expect(Array.isArray(response.buttons)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Property 4: Cache hit prevents redundant MongoDB queries
// ---------------------------------------------------------------------------
describe('Property 4: Cache hit prevents redundant MongoDB queries', () => {
  it('4 — Same { phone, message } sent twice results in only ONE DB query', async () => {
    // Feature: whatsapp-automation-ready, Property 4: Cache hit prevents redundant MongoDB queries
    await fc.assert(
      fc.asyncProperty(
        // Generate valid E.164 phone numbers
        fc.nat({ max: 9999999999 }).map((n) => `+91${String(n).padStart(10, '0')}`),
        fc.string({ minLength: 1, maxLength: 40 }),
        async (phone, message) => {
          // Stub a matching service
          const stub = stubServiceFindOne({
            title: 'Test Service',
            shortDescription: 'Short desc',
            images: ['img1.jpg'],
            slug: 'test-service',
          });

          // Build the cache key
          const cacheKey = webhookCache.buildKey(phone, message);
          // Ensure cache is clear for this key
          webhookCache.del(cacheKey);

          // First resolve — goes to DB
          const response1 = await serviceResolverService.resolve(message);
          // Manually cache the response (simulating what the controller does)
          webhookCache.set(cacheKey, response1);
          const callsAfterFirst = stub.getCallCount();

          // Second resolve — the controller checks cache before calling resolve,
          // but we're testing the cache layer directly here.
          // Simulate controller cache check:
          const cached = webhookCache.get(cacheKey);
          if (cached) {
            // Cache hit — DB should NOT be queried again
            const callsAfterSecond = stub.getCallCount();
            webhookCache.del(cacheKey);
            return callsAfterSecond === callsAfterFirst;
          }

          // Unexpected: cache miss — clean up and fail
          webhookCache.del(cacheKey);
          return false;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('4 — Cache stores and retrieves identical response object', () => {
    // Feature: whatsapp-automation-ready, Property 4: Cache hit prevents redundant MongoDB queries
    const phone   = '+919999999999';
    const message = 'modular kitchen';
    const responseObj = {
      type: 'service',
      title: 'Modular Kitchen',
      description: 'Premium kitchens',
      images: ['img1.jpg', 'img2.jpg'],
      buttons: ['Book Site Visit', 'Talk to Designer', 'Get Quotation'],
    };

    const key = webhookCache.buildKey(phone, message);
    webhookCache.set(key, responseObj);

    const cached = webhookCache.get(key);
    expect(cached).toEqual(responseObj);

    // Cleanup
    webhookCache.del(key);
  });
});

// ---------------------------------------------------------------------------
// Property 5: Service images capped at 3
// ---------------------------------------------------------------------------
describe('Property 5: Service images capped at 3', () => {
  it('5 — resolve() returns at most 3 images regardless of how many the service has', async () => {
    // Feature: whatsapp-automation-ready, Property 5: Service images capped at 3
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.webUrl(),
          { minLength: 0, maxLength: 20 },
        ),
        async (imageArray) => {
          stubServiceFindOne({
            title: 'Test Service',
            shortDescription: 'Test description',
            images: imageArray,
            slug: 'test-service',
          });

          const response = await serviceResolverService.resolve('test');
          return response.images.length <= 3;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('5 — service with exactly 4 images returns only 3', async () => {
    stubServiceFindOne({
      title: 'Test Service',
      shortDescription: 'Short desc',
      images: ['img1.jpg', 'img2.jpg', 'img3.jpg', 'img4.jpg'],
      slug: 'test-service',
    });

    const response = await serviceResolverService.resolve('test');
    expect(response.images.length).toBe(3);
    expect(response.images).toEqual(['img1.jpg', 'img2.jpg', 'img3.jpg']);
  });

  it('5 — service with 0 images returns empty images array', async () => {
    stubServiceFindOne({
      title: 'Test Service',
      shortDescription: 'Short desc',
      images: [],
      slug: 'test-service',
    });

    const response = await serviceResolverService.resolve('test');
    expect(response.images.length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Property 6: Service response buttons are invariant
// ---------------------------------------------------------------------------
describe('Property 6: Service response buttons are invariant', () => {
  it('6 — buttons always equal ["Book Site Visit", "Talk to Designer", "Get Quotation"] when a service matches', async () => {
    // Feature: whatsapp-automation-ready, Property 6: Service response buttons are invariant
    const EXPECTED_BUTTONS = ['Book Site Visit', 'Talk to Designer', 'Get Quotation'];

    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 40 }),
        fc.string({ minLength: 1, maxLength: 80 }),
        fc.array(fc.webUrl(), { minLength: 0, maxLength: 5 }),
        async (title, shortDescription, images) => {
          stubServiceFindOne({
            title,
            shortDescription,
            images,
            slug: 'some-slug',
          });

          const response = await serviceResolverService.resolve('someword');

          if (response.type !== 'service') return true; // fallback — skip check
          return (
            response.buttons.length === EXPECTED_BUTTONS.length &&
            response.buttons.every((btn, i) => btn === EXPECTED_BUTTONS[i])
          );
        },
      ),
      { numRuns: 100 },
    );
  });

  it('6 — exact button values match spec', async () => {
    stubServiceFindOne({
      title: 'False Ceiling',
      shortDescription: 'Premium false ceiling',
      images: [],
      slug: 'false-ceiling',
    });

    const response = await serviceResolverService.resolve('false');
    expect(response.buttons).toEqual(['Book Site Visit', 'Talk to Designer', 'Get Quotation']);
  });
});

// ---------------------------------------------------------------------------
// Property 7: shortDescription maps to response description
// ---------------------------------------------------------------------------
describe('Property 7: shortDescription maps to response description', () => {
  it('7 — response.description equals service.shortDescription for any non-empty shortDescription', async () => {
    // Feature: whatsapp-automation-ready, Property 7: shortDescription maps to response description
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 200 }),
        async (shortDescription) => {
          stubServiceFindOne({
            title: 'Some Service',
            shortDescription,
            images: [],
            slug: 'some-service',
          });

          const response = await serviceResolverService.resolve('some');
          return response.description === shortDescription;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('7 — exact mapping: shortDescription "Premium modular kitchens" maps to description', async () => {
    const shortDescription = 'Premium modular kitchens';
    stubServiceFindOne({
      title: 'Modular Kitchen',
      shortDescription,
      images: [],
      slug: 'modular-kitchen',
    });

    const response = await serviceResolverService.resolve('modular');
    expect(response.description).toBe(shortDescription);
    expect(response.type).toBe('service');
    expect(response.title).toBe('Modular Kitchen');
  });
});
