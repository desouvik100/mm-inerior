/**
 * Unit Tests — projectGallery
 *
 * Feature: whatsapp-premium-upgrade
 * Task: 6.1 Update fetchProjects() changes
 *
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5
 *
 * Tests cover:
 * - 3-item cap on fetchProjects results (Req 4.1)
 * - Preference for service slug + budget match (Req 4.2)
 * - Fallback to recent projects when no match (Req 4.3)
 * - Caption contains title and truncated description (Req 4.4, 4.5)
 * - buildClosingMenu and matchClosingAction
 *
 * Uses _setProjectModel() injection to supply a mock Project model so no
 * live MongoDB connection is required.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const {
  fetchProjects,
  formatCaption,
  buildClosingMenu,
  matchClosingAction,
  _setProjectModel,
} = require('../services/projectGallery.js');

// ────────────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────────────

/**
 * Build a chainable query mock that resolves with `docs` at .lean().
 */
function makeChain(docs) {
  const chain = {
    sort: () => chain,
    limit: () => chain,
    lean: () => Promise.resolve(docs),
  };
  return chain;
}

/** Sample project fixture */
function makeProject(overrides = {}) {
  return {
    title: overrides.title ?? 'Sample Project',
    description: overrides.description ?? 'A beautiful interior design project.',
    location: overrides.location ?? 'Mumbai',
    budgetRange: overrides.budgetRange ?? '₹50,000 – ₹1,00,000',
    timeline: overrides.timeline ?? '4 weeks',
    thumbnail: overrides.thumbnail ?? 'https://res.cloudinary.com/sample/image.jpg',
    ...overrides,
  };
}

/** Build a mock Project model with a controllable find() */
function makeMockModel(findImpl) {
  return { find: findImpl };
}

afterEach(() => {
  // Restore real model after each test (no-op — we never loaded it during tests)
  vi.restoreAllMocks();
});

// ────────────────────────────────────────────────────────────────────────────
// fetchProjects — Req 4.1: cap at 3
// ────────────────────────────────────────────────────────────────────────────
describe('Req 4.1: fetchProjects returns at most 3 items', () => {
  it('returns exactly 3 items when DB returns 3 matching projects', async () => {
    const projects = [makeProject(), makeProject(), makeProject()];
    const mockFind = vi.fn().mockReturnValue(makeChain(projects));
    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('modular-kitchen', '₹50,000 – ₹1,00,000');
    expect(result.length).toBe(3);
  });

  it('returns 2 items when DB matched query returns only 2 projects', async () => {
    const projects = [makeProject(), makeProject()];
    const mockFind = vi.fn().mockReturnValue(makeChain(projects));
    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('modular-kitchen', '₹50,000 – ₹1,00,000');
    expect(result.length).toBe(2);
    expect(result.length).toBeLessThanOrEqual(3);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// fetchProjects — Req 4.2: prefer service + budget match
// ────────────────────────────────────────────────────────────────────────────
describe('Req 4.2: fetchProjects prefers service slug + budget match', () => {
  it('returns matched projects without reaching fallback when service+budget match exists', async () => {
    const matchedProjects = [
      makeProject({ title: 'Kitchen Budget Match 1' }),
      makeProject({ title: 'Kitchen Budget Match 2' }),
    ];
    // First call (strategy 1: service+budget) returns results — should stop here
    const mockFind = vi.fn().mockReturnValueOnce(makeChain(matchedProjects));
    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('modular-kitchen', '₹50,000 – ₹1,00,000');

    // mockFind called exactly once — stopped at strategy 1
    expect(mockFind).toHaveBeenCalledTimes(1);
    expect(result).toEqual(matchedProjects);
  });

  it('falls to service-only match (strategy 2) when service+budget returns empty', async () => {
    const serviceProjects = [makeProject({ title: 'Kitchen Only' })];
    const mockFind = vi.fn()
      .mockReturnValueOnce(makeChain([]))            // strategy 1: service+budget → empty
      .mockReturnValueOnce(makeChain(serviceProjects)); // strategy 2: service-only → found

    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('modular-kitchen', '₹50,000 – ₹1,00,000');

    expect(mockFind).toHaveBeenCalledTimes(2);
    expect(result).toEqual(serviceProjects);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// fetchProjects — Req 4.3: fallback to recent projects, never empty
// ────────────────────────────────────────────────────────────────────────────
describe('Req 4.3: fetchProjects falls back to recent projects — never empty', () => {
  it('falls back to recent projects when all matching strategies return empty', async () => {
    const recentProjects = [
      makeProject({ title: 'Recent 1' }),
      makeProject({ title: 'Recent 2' }),
      makeProject({ title: 'Recent 3' }),
    ];
    const mockFind = vi.fn()
      .mockReturnValueOnce(makeChain([]))           // strategy 1: service+budget → empty
      .mockReturnValueOnce(makeChain([]))           // strategy 2: service-only → empty
      .mockReturnValueOnce(makeChain([]))           // strategy 3: budget-only → empty
      .mockReturnValueOnce(makeChain(recentProjects)); // strategy 4: fallback → found

    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('unknown-service', '₹9,99,999');

    expect(result).toEqual(recentProjects);
    expect(result.length).toBe(3);
  });

  it('returns empty array when DB is genuinely empty (edge case — never throws)', async () => {
    const mockFind = vi.fn()
      .mockReturnValueOnce(makeChain([]))
      .mockReturnValueOnce(makeChain([]))
      .mockReturnValueOnce(makeChain([]))
      .mockReturnValueOnce(makeChain([]));

    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('any-service', 'any-budget');

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it('skips service strategies and falls back when serviceSlug is empty', async () => {
    const recentProjects = [makeProject({ title: 'Fallback A' })];
    // With no serviceSlug:
    //   strategies 1 and 2 are skipped
    //   strategy 3 (budget-only) runs first since searchTerm is present
    const mockFind = vi.fn()
      .mockReturnValueOnce(makeChain([]))            // strategy 3: budget-only → empty
      .mockReturnValueOnce(makeChain(recentProjects)); // strategy 4: fallback

    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('', '₹50,000');
    expect(result).toEqual(recentProjects);
  });

  it('goes straight to fallback when both serviceSlug and budgetLabel are empty', async () => {
    const recentProjects = [makeProject({ title: 'No-param Fallback' })];
    // Both empty → strategies 1, 2, 3 all skipped → goes straight to strategy 4
    const mockFind = vi.fn()
      .mockReturnValueOnce(makeChain(recentProjects));

    _setProjectModel(makeMockModel(mockFind));

    const result = await fetchProjects('', '');
    expect(result).toEqual(recentProjects);
    // Only one DB call needed
    expect(mockFind).toHaveBeenCalledTimes(1);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// formatCaption — Req 4.4, 4.5: caption structure and truncation
// ────────────────────────────────────────────────────────────────────────────
describe('formatCaption — Req 4.4 & 4.5', () => {
  it('contains the project title in bold WhatsApp format', () => {
    const project = makeProject({ title: 'Modern Kitchen' });
    const caption = formatCaption(project);
    expect(caption).toContain('*Modern Kitchen*');
  });

  it('contains location when present', () => {
    const project = makeProject({ location: 'Pune' });
    const caption = formatCaption(project);
    expect(caption).toContain('Pune');
  });

  it('omits location line when location is absent', () => {
    const project = makeProject({ location: '' });
    const caption = formatCaption(project);
    expect(caption).not.toContain('📍');
  });

  it('contains description when non-empty', () => {
    const project = makeProject({ description: 'A cozy living room.' });
    const caption = formatCaption(project);
    expect(caption).toContain('A cozy living room.');
  });

  it('truncates description longer than 120 characters to 120 chars + ellipsis', () => {
    const longDesc = 'A'.repeat(200);
    const project = makeProject({ description: longDesc });
    const caption = formatCaption(project);

    const lines = caption.split('\n');
    const descLine = lines.find(l => l.startsWith('A'));
    expect(descLine).toBeDefined();
    // Text before ellipsis must be ≤ 120 chars
    const textBeforeEllipsis = descLine.replace('…', '');
    expect(textBeforeEllipsis.length).toBeLessThanOrEqual(120);
    expect(descLine).toMatch(/…$/);
  });

  it('does not truncate description of exactly 120 characters', () => {
    const exactDesc = 'B'.repeat(120);
    const project = makeProject({ description: exactDesc });
    const caption = formatCaption(project);
    expect(caption).toContain(exactDesc);
    expect(caption).not.toContain('…');
  });

  it('does not truncate description shorter than 120 characters', () => {
    const shortDesc = 'Short description.';
    const project = makeProject({ description: shortDesc });
    const caption = formatCaption(project);
    expect(caption).toContain(shortDesc);
    expect(caption).not.toContain('…');
  });

  it('contains budget range when present', () => {
    const project = makeProject({ budgetRange: '₹1,00,000 – ₹3,00,000' });
    const caption = formatCaption(project);
    expect(caption).toContain('₹1,00,000 – ₹3,00,000');
  });

  it('contains timeline when present', () => {
    const project = makeProject({ timeline: '6 weeks' });
    const caption = formatCaption(project);
    expect(caption).toContain('6 weeks');
  });

  it('returns a non-empty string even for a minimal project with only a title', () => {
    const caption = formatCaption({ title: 'Minimal Project' });
    expect(typeof caption).toBe('string');
    expect(caption.length).toBeGreaterThan(0);
    expect(caption).toContain('Minimal Project');
  });
});

// ────────────────────────────────────────────────────────────────────────────
// buildClosingMenu — Req 4.6: canonical four-option ClosingPrompt
// ────────────────────────────────────────────────────────────────────────────
describe('buildClosingMenu — Req 4.6', () => {
  it('includes all four required options in the correct order', () => {
    const menu = buildClosingMenu('Modular Kitchen');
    expect(menu).toContain('1️⃣');
    expect(menu).toContain('2️⃣');
    expect(menu).toContain('3️⃣');
    expect(menu).toContain('4️⃣');
    expect(menu).toContain('View More Designs');
    expect(menu).toContain('Book a Site Visit');
    expect(menu).toContain('Talk to a Designer');
    expect(menu).toContain('Request a Free Quotation');
  });

  it('includes the service title in the message', () => {
    const menu = buildClosingMenu('Living Room');
    expect(menu).toContain('Living Room');
  });

  it('falls back gracefully when serviceTitle is empty', () => {
    const menu = buildClosingMenu('');
    expect(typeof menu).toBe('string');
    expect(menu.length).toBeGreaterThan(0);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// matchClosingAction — Req 4.6: numbering matches canonical ClosingPrompt
// ────────────────────────────────────────────────────────────────────────────
describe('matchClosingAction', () => {
  it('"1" → more_designs', () => {
    expect(matchClosingAction('1')).toBe('more_designs');
  });

  it('"2" → site_visit', () => {
    expect(matchClosingAction('2')).toBe('site_visit');
  });

  it('"3" → handover (talk to designer)', () => {
    expect(matchClosingAction('3')).toBe('handover');
  });

  it('"4" → quotation', () => {
    expect(matchClosingAction('4')).toBe('quotation');
  });

  it('"site visit" keyword → site_visit', () => {
    expect(matchClosingAction('site visit')).toBe('site_visit');
  });

  it('"talk to designer" keyword → handover', () => {
    expect(matchClosingAction('talk to designer')).toBe('handover');
  });

  it('"quotation" keyword → quotation', () => {
    expect(matchClosingAction('quotation')).toBe('quotation');
  });

  it('"view more" keyword → more_designs', () => {
    expect(matchClosingAction('view more')).toBe('more_designs');
  });

  it('unrecognised input → null', () => {
    expect(matchClosingAction('something else entirely')).toBeNull();
  });
});
