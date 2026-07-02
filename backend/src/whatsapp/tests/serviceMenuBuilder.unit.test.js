/**
 * Unit Tests — serviceMenuBuilder
 *
 * Feature: whatsapp-premium-upgrade
 * Task: 3.2 Update serviceMenuBuilder.js — matchService() improvements
 *
 * Validates: Requirements 2.2, 2.3, 2.4, 2.5
 *
 * Tests cover:
 * - Fast-path numeric index lookup (Req 2.3)
 * - Alias coverage for all required groups (Req 2.4)
 * - Partial match fallback (Req 2.3 — Fuzzy_Match)
 * - Natural-language service name matching (Req 2.2)
 */

import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const { matchService } = require('../services/serviceMenuBuilder.js');

// ────────────────────────────────────────────────────────────────────────────
// Test fixtures — sample menu snapshot
// ────────────────────────────────────────────────────────────────────────────
const SAMPLE_MENU = [
  { index: 1, slug: 'false-ceiling', title: 'False Ceiling' },
  { index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' },
  { index: 3, slug: 'wardrobe', title: 'Wardrobe' },
  { index: 4, slug: 'pvc-panel', title: 'PVC Panel' },
  { index: 5, slug: 'living-room', title: 'Living Room' },
  { index: 6, slug: 'tv-unit', title: 'TV Unit' },
  { index: 7, slug: 'bedroom', title: 'Bedroom' },
];

// ────────────────────────────────────────────────────────────────────────────
// Requirement 2.3: Numeric fast-path — skip all fuzzy logic
// ────────────────────────────────────────────────────────────────────────────
describe('Requirement 2.3: Numeric fast-path', () => {
  it('numeric string "1" returns the first menu item immediately', () => {
    const result = matchService('1', SAMPLE_MENU);
    expect(result).toEqual({ index: 1, slug: 'false-ceiling', title: 'False Ceiling' });
  });

  it('numeric string "3" returns the third menu item', () => {
    const result = matchService('3', SAMPLE_MENU);
    expect(result).toEqual({ index: 3, slug: 'wardrobe', title: 'Wardrobe' });
  });

  it('numeric string "7" returns the seventh menu item', () => {
    const result = matchService('7', SAMPLE_MENU);
    expect(result).toEqual({ index: 7, slug: 'bedroom', title: 'Bedroom' });
  });

  it('numeric string with leading/trailing spaces "  2  " is trimmed and matched', () => {
    const result = matchService('  2  ', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('out-of-range numeric string "99" returns null (no fuzzy fallback)', () => {
    const result = matchService('99', SAMPLE_MENU);
    expect(result).toBeNull();
  });

  it('numeric string "0" returns null', () => {
    const result = matchService('0', SAMPLE_MENU);
    expect(result).toBeNull();
  });

  it('negative numeric string "-1" is NOT treated as pure numeric (contains non-digit)', () => {
    // The regex /^\d+$/ does not match negative numbers, so this falls through to fuzzy match
    const result = matchService('-1', SAMPLE_MENU);
    // No service matches "-1" as title or alias → returns null
    expect(result).toBeNull();
  });
});

// ────────────────────────────────────────────────────────────────────────────
// Requirement 2.4: SERVICE_ALIASES coverage — all required alias groups
// ────────────────────────────────────────────────────────────────────────────
describe('Requirement 2.4: Alias coverage', () => {
  it('ceiling → false-ceiling', () => {
    const result = matchService('ceiling', SAMPLE_MENU);
    expect(result).toEqual({ index: 1, slug: 'false-ceiling', title: 'False Ceiling' });
  });

  it('kitchen → modular-kitchen', () => {
    const result = matchService('kitchen', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('modular kitchen → modular-kitchen', () => {
    const result = matchService('modular kitchen', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('need kitchen → modular-kitchen', () => {
    const result = matchService('need kitchen', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('wardrobe → wardrobe', () => {
    const result = matchService('wardrobe', SAMPLE_MENU);
    expect(result).toEqual({ index: 3, slug: 'wardrobe', title: 'Wardrobe' });
  });

  it('cupboard → wardrobe', () => {
    const result = matchService('cupboard', SAMPLE_MENU);
    expect(result).toEqual({ index: 3, slug: 'wardrobe', title: 'Wardrobe' });
  });

  it('almirah → wardrobe', () => {
    const result = matchService('almirah', SAMPLE_MENU);
    expect(result).toEqual({ index: 3, slug: 'wardrobe', title: 'Wardrobe' });
  });

  it('pvc → pvc-panel', () => {
    const result = matchService('pvc', SAMPLE_MENU);
    expect(result).toEqual({ index: 4, slug: 'pvc-panel', title: 'PVC Panel' });
  });

  it('wall panel → pvc-panel', () => {
    const result = matchService('wall panel', SAMPLE_MENU);
    expect(result).toEqual({ index: 4, slug: 'pvc-panel', title: 'PVC Panel' });
  });

  it('living → living-room', () => {
    const result = matchService('living', SAMPLE_MENU);
    expect(result).toEqual({ index: 5, slug: 'living-room', title: 'Living Room' });
  });

  it('hall → living-room', () => {
    const result = matchService('hall', SAMPLE_MENU);
    expect(result).toEqual({ index: 5, slug: 'living-room', title: 'Living Room' });
  });

  it('drawing room → living-room', () => {
    const result = matchService('drawing room', SAMPLE_MENU);
    expect(result).toEqual({ index: 5, slug: 'living-room', title: 'Living Room' });
  });

  it('tv → tv-unit', () => {
    const result = matchService('tv', SAMPLE_MENU);
    expect(result).toEqual({ index: 6, slug: 'tv-unit', title: 'TV Unit' });
  });

  it('tv unit → tv-unit', () => {
    const result = matchService('tv unit', SAMPLE_MENU);
    expect(result).toEqual({ index: 6, slug: 'tv-unit', title: 'TV Unit' });
  });
});

// ────────────────────────────────────────────────────────────────────────────
// Requirement 2.5: Partial alias match returns first matching service
// ────────────────────────────────────────────────────────────────────────────
describe('Requirement 2.5: Partial alias match', () => {
  it('message containing alias keyword "ceiling work" matches false-ceiling', () => {
    const result = matchService('ceiling work', SAMPLE_MENU);
    expect(result).toEqual({ index: 1, slug: 'false-ceiling', title: 'False Ceiling' });
  });

  it('message "I need kitchen design" matches modular-kitchen via alias', () => {
    const result = matchService('I need kitchen design', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('message "show me pvc options" matches pvc-panel', () => {
    const result = matchService('show me pvc options', SAMPLE_MENU);
    expect(result).toEqual({ index: 4, slug: 'pvc-panel', title: 'PVC Panel' });
  });
});

// ────────────────────────────────────────────────────────────────────────────
// Requirement 2.3: Fuzzy_Match for natural-language input
// ────────────────────────────────────────────────────────────────────────────
describe('Requirement 2.3: Fuzzy matching for natural-language', () => {
  it('exact title match "Modular Kitchen" returns the service', () => {
    const result = matchService('Modular Kitchen', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('case-insensitive exact match "false ceiling" returns the service', () => {
    const result = matchService('false ceiling', SAMPLE_MENU);
    expect(result).toEqual({ index: 1, slug: 'false-ceiling', title: 'False Ceiling' });
  });

  it('partial title match "Wardrobe" returns the service', () => {
    const result = matchService('ward', SAMPLE_MENU);
    expect(result).toEqual({ index: 3, slug: 'wardrobe', title: 'Wardrobe' });
  });

  it('partial title match "Living" returns living-room', () => {
    const result = matchService('Living', SAMPLE_MENU);
    expect(result).toEqual({ index: 5, slug: 'living-room', title: 'Living Room' });
  });

  it('unknown input "unknown service" returns null', () => {
    const result = matchService('unknown service', SAMPLE_MENU);
    expect(result).toBeNull();
  });
});

// ────────────────────────────────────────────────────────────────────────────
// Edge cases
// ────────────────────────────────────────────────────────────────────────────
describe('Edge cases', () => {
  it('empty string returns null', () => {
    const result = matchService('', SAMPLE_MENU);
    expect(result).toBeNull();
  });

  it('whitespace-only string returns null', () => {
    const result = matchService('   ', SAMPLE_MENU);
    expect(result).toBeNull();
  });

  it('null message returns null', () => {
    const result = matchService(null, SAMPLE_MENU);
    expect(result).toBeNull();
  });

  it('undefined message returns null', () => {
    const result = matchService(undefined, SAMPLE_MENU);
    expect(result).toBeNull();
  });

  it('empty menuSnapshot returns null', () => {
    const result = matchService('kitchen', []);
    expect(result).toBeNull();
  });

  it('null menuSnapshot returns null', () => {
    const result = matchService('kitchen', null);
    expect(result).toBeNull();
  });
});

// ────────────────────────────────────────────────────────────────────────────
// Requirement 2.2: Accept both numeric index and natural-language input
// ────────────────────────────────────────────────────────────────────────────
describe('Requirement 2.2: Accept both numeric and natural-language input', () => {
  it('numeric input "2" matches modular-kitchen', () => {
    const result = matchService('2', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('natural-language input "kitchen" matches modular-kitchen', () => {
    const result = matchService('kitchen', SAMPLE_MENU);
    expect(result).toEqual({ index: 2, slug: 'modular-kitchen', title: 'Modular Kitchen' });
  });

  it('numeric input "6" matches tv-unit', () => {
    const result = matchService('6', SAMPLE_MENU);
    expect(result).toEqual({ index: 6, slug: 'tv-unit', title: 'TV Unit' });
  });

  it('natural-language input "tv" matches tv-unit', () => {
    const result = matchService('tv', SAMPLE_MENU);
    expect(result).toEqual({ index: 6, slug: 'tv-unit', title: 'TV Unit' });
  });
});
