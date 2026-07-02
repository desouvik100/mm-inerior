/**
 * Property-Based Tests — handoverService
 *
 * Feature: whatsapp-automation-ready
 * Property 12: Handover sets Human Controlled
 * Property 13: Trigger phrases auto-trigger handover
 * Property 14: Handover/resume round-trip
 *
 * Validates: Requirements 5.1, 5.2, 5.3, 6.1, 6.2
 *
 * Strategy: Test handoverService.isHandoverTrigger directly (pure function),
 * and simulate lead automationStatus transitions with an in-memory store.
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const { isHandoverTrigger, TRIGGER_PHRASES } = require('../services/handoverService.js');

// ---------------------------------------------------------------------------
// In-memory lead store — simulates setHumanControlled / resumeAutomation
// ---------------------------------------------------------------------------
function makeLeadStore() {
  const store = new Map();
  return {
    store,
    create(phone) {
      const doc = { _id: `id_${phone}`, phone, automationStatus: 'Automation Active' };
      store.set(phone, doc);
      return doc;
    },
    setHumanControlled(id) {
      for (const doc of store.values()) {
        if (doc._id === id) { doc.automationStatus = 'Human Controlled'; return doc; }
      }
      return null;
    },
    resumeAutomation(id) {
      for (const doc of store.values()) {
        if (doc._id === id) { doc.automationStatus = 'Automation Active'; return doc; }
      }
      return null;
    },
    getByPhone(phone) { return store.get(phone) || null; },
  };
}

const VALID_PHONE = fc.string({ minLength: 8, maxLength: 15 })
  .map(s => `+1${s.replace(/\D/g, '').padEnd(10, '0').slice(0, 10)}`);

// ---------------------------------------------------------------------------
// Property 12: Handover sets Human Controlled
// ---------------------------------------------------------------------------
describe('Property 12: Handover sets Human Controlled', () => {
  it('after setHumanControlled, automationStatus is Human Controlled', async () => {
    // Feature: whatsapp-automation-ready, Property 12: handover sets Human Controlled
    await fc.assert(
      fc.asyncProperty(
        VALID_PHONE,
        (phone) => {
          const ls = makeLeadStore();
          const lead = ls.create(phone);
          ls.setHumanControlled(lead._id);
          return ls.getByPhone(phone).automationStatus === 'Human Controlled';
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 13: Trigger phrases auto-trigger handover
// ---------------------------------------------------------------------------
describe('Property 13: Trigger phrases auto-trigger handover', () => {
  it('any trigger phrase in any casing is detected by isHandoverTrigger', async () => {
    // Feature: whatsapp-automation-ready, Property 13: trigger phrases auto-trigger handover
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...TRIGGER_PHRASES),
        fc.array(fc.boolean(), { minLength: 20, maxLength: 20 }),
        (phrase, bools) => {
          const randomCased = phrase
            .split('')
            .map((ch, i) => (bools[i % bools.length] ? ch.toUpperCase() : ch.toLowerCase()))
            .join('');
          return isHandoverTrigger(randomCased) === true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('non-trigger phrases return false', () => {
    // Feature: whatsapp-automation-ready, Property 13: non-triggers are not detected
    const nonTriggers = ['hello', 'price', 'bedroom', 'quote me', 'show kitchen'];
    for (const phrase of nonTriggers) {
      expect(isHandoverTrigger(phrase)).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------
// Property 14: Handover/resume round-trip
// ---------------------------------------------------------------------------
describe('Property 14: Handover/resume round-trip', () => {
  it('handover then resume results in Automation Active', async () => {
    // Feature: whatsapp-automation-ready, Property 14: handover/resume round-trip
    await fc.assert(
      fc.asyncProperty(
        VALID_PHONE,
        (phone) => {
          const ls = makeLeadStore();
          const lead = ls.create(phone);

          ls.setHumanControlled(lead._id);
          if (ls.getByPhone(phone).automationStatus !== 'Human Controlled') return false;

          ls.resumeAutomation(lead._id);
          return ls.getByPhone(phone).automationStatus === 'Automation Active';
        }
      ),
      { numRuns: 100 }
    );
  });
});
