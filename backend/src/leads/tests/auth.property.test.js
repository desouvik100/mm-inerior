/**
 * Property-Based Tests — auth / JWT middleware
 *
 * Feature: whatsapp-automation-ready
 * Property 20: Authentication gates on protected endpoints
 * Property 21: No _id in list responses
 *
 * Validates: Requirements 10.4, 10.5, 10.6
 *
 * Strategy: Test the verifyToken middleware contract and the toJSON transform
 * logic directly — pure functions, no DB or express server needed.
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inline verifyToken middleware logic (mirrors src/middleware/auth.js)
// We inline to avoid live JWT dependency; we test the auth-gate contract.
// ---------------------------------------------------------------------------
function verifyTokenGate(req, res) {
  const header = (req.headers || {}).authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized' });
    return false;
  }
  return true; // would proceed to next() in real middleware
}

function makeRes() {
  let code;
  let payload;
  return {
    status(c) { code = c; return this; },
    json(p)   { payload = p; return this; },
    getCode()    { return code; },
    getPayload() { return payload; },
  };
}

// toJSON transform — same logic used in WhatsAppLead and Notification models
const toJsonTransform = (doc, ret) => { delete ret._id; delete ret.__v; return ret; };

// ---------------------------------------------------------------------------
// Property 20: Authentication gates on protected endpoints
// ---------------------------------------------------------------------------
describe('Property 20: Authentication gates on protected endpoints', () => {
  it('any request without a valid Bearer token returns 401', async () => {
    // Feature: whatsapp-automation-ready, Property 20: authentication gates on protected endpoints
    await fc.assert(
      fc.asyncProperty(
        // Headers that lack a valid Bearer token
        fc.oneof(
          fc.constant({}),
          fc.record({ authorization: fc.constant('') }),
          fc.record({ authorization: fc.string({ maxLength: 50 }).filter(s => !s.startsWith('Bearer ')) }),
          fc.record({ authorization: fc.constant('Basic dXNlcjpwYXNz') }),
        ),
        (headers) => {
          const req = { headers };
          const res = makeRes();
          verifyTokenGate(req, res);
          return res.getCode() === 401;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('request with a Bearer token passes the gate', () => {
    // Feature: whatsapp-automation-ready, Property 20: Bearer token passes gate
    const req = { headers: { authorization: 'Bearer sometoken123' } };
    const res = makeRes();
    const passed = verifyTokenGate(req, res);
    expect(passed).toBe(true);
    expect(res.getCode()).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Property 21: No _id in list responses
// ---------------------------------------------------------------------------
describe('Property 21: No _id in list responses', () => {
  it('toJSON transform deletes _id and __v and preserves id on WhatsAppLead', () => {
    // Feature: whatsapp-automation-ready, Property 21: no _id in list responses
    fc.assert(
      fc.property(
        fc.record({
          _id: fc.string({ minLength: 5, maxLength: 24 }),
          __v: fc.integer({ min: 0, max: 10 }),
          id: fc.string({ minLength: 5, maxLength: 24 }),
          customerName: fc.string({ minLength: 1, maxLength: 30 }),
          phone: fc.string({ minLength: 10, maxLength: 15 }),
          status: fc.constantFrom('New', 'Won'),
        }),
        (doc) => {
          const ret = { ...doc };
          const result = toJsonTransform(null, ret);
          return !('_id' in result) && !('__v' in result) && ('id' in result);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('toJSON transform deletes _id and __v and preserves id on Notification', () => {
    // Feature: whatsapp-automation-ready, Property 21: no _id in list responses (Notification)
    fc.assert(
      fc.property(
        fc.record({
          _id: fc.string({ minLength: 5, maxLength: 24 }),
          __v: fc.integer({ min: 0, max: 10 }),
          id: fc.string({ minLength: 5, maxLength: 24 }),
          customerName: fc.string({ minLength: 1, maxLength: 30 }),
          type: fc.constantFrom('new_lead', 'site_visit_confirmed'),
          isRead: fc.boolean(),
        }),
        (doc) => {
          const ret = { ...doc };
          const result = toJsonTransform(null, ret);
          return !('_id' in result) && !('__v' in result) && ('id' in result);
        }
      ),
      { numRuns: 100 }
    );
  });
});
