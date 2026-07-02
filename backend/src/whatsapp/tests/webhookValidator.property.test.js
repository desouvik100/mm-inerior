/**
 * Property-Based Tests — webhookValidator middleware
 *
 * Feature: whatsapp-automation-ready
 * Property 2: Invalid payload always returns 422
 * Property 3: Message sanitization removes HTML
 *
 * Validates: Requirements 1.5, 1.6, 1.7, 10.1, 10.2
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const webhookValidator = require('../../whatsapp/validators/webhookValidator.js');

// ---------------------------------------------------------------------------
// Mock req/res/next helpers
// ---------------------------------------------------------------------------
function makeReq(body) {
  return { body: { ...body } };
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

function makeNext() {
  let called = false;
  const fn = () => { called = true; };
  fn.wasCalled = () => called;
  return fn;
}

// E.164 regex — same as in the validator
const E164_REGEX = /^\+[1-9]\d{7,14}$/;

// ---------------------------------------------------------------------------
// Property 2a — Non-E.164 phone always returns 422
// ---------------------------------------------------------------------------
describe('Property 2: Invalid payload always returns 422', () => {
  it('2a — Non-E.164 phone string always returns 422', async () => {
    // Feature: whatsapp-automation-ready, Property 2: Invalid payload always returns 422
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter((s) => !E164_REGEX.test(s.trim()) && s.trim().length > 0),
        async (phone) => {
          const req  = makeReq({ phone, message: 'hello' });
          const res  = makeRes();
          const next = makeNext();

          webhookValidator(req, res, next);

          // Must respond 422 and must NOT call next
          return res.getCode() === 422 && !next.wasCalled();
        },
      ),
      { numRuns: 100 },
    );
  });

  // ---------------------------------------------------------------------------
  // Property 2b — Missing phone returns 422
  // ---------------------------------------------------------------------------
  it('2b — Missing phone field returns 422', () => {
    // Feature: whatsapp-automation-ready, Property 2: Invalid payload always returns 422
    const req  = makeReq({ message: 'hello' });
    const res  = makeRes();
    const next = makeNext();

    webhookValidator(req, res, next);

    expect(res.getCode()).toBe(422);
    expect(res.getPayload()).toMatchObject({
      message: 'Validation failed',
      errors: { phone: expect.any(String) },
    });
    expect(next.wasCalled()).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // Property 2c — Missing message returns 422
  // ---------------------------------------------------------------------------
  it('2c — Missing message field returns 422', () => {
    // Feature: whatsapp-automation-ready, Property 2: Invalid payload always returns 422
    const req  = makeReq({ phone: '+919876543210' });
    const res  = makeRes();
    const next = makeNext();

    webhookValidator(req, res, next);

    expect(res.getCode()).toBe(422);
    expect(res.getPayload()).toMatchObject({
      message: 'Validation failed',
      errors: { message: expect.any(String) },
    });
    expect(next.wasCalled()).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // Property 2d — Empty string phone returns 422
  // ---------------------------------------------------------------------------
  it('2d — Empty string phone returns 422', () => {
    const req  = makeReq({ phone: '', message: 'hello' });
    const res  = makeRes();
    const next = makeNext();

    webhookValidator(req, res, next);

    expect(res.getCode()).toBe(422);
    expect(next.wasCalled()).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // Property 2e — Empty string message returns 422
  // ---------------------------------------------------------------------------
  it('2e — Empty string message returns 422', () => {
    const req  = makeReq({ phone: '+919876543210', message: '' });
    const res  = makeRes();
    const next = makeNext();

    webhookValidator(req, res, next);

    expect(res.getCode()).toBe(422);
    expect(next.wasCalled()).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Property 3 — Message sanitization removes HTML
// ---------------------------------------------------------------------------
describe('Property 3: Message sanitization removes HTML', () => {
  it('3 — HTML tags are stripped from the message before next() is called', async () => {
    // Feature: whatsapp-automation-ready, Property 3: Message sanitization removes HTML

    // Common HTML tags to inject into generated messages
    const htmlTags = ['<b>', '</b>', '<script>', '</script>', '<img>', '<a href="#">', '</a>', '<p>', '</p>'];

    await fc.assert(
      fc.asyncProperty(
        // Generate a base string and pick one or more HTML tags to embed in it
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.constantFrom(...htmlTags),
        fc.constantFrom(...htmlTags),
        async (base, tag1, tag2) => {
          const messageWithHtml = `${tag1}${base}${tag2}`;

          const req  = makeReq({ phone: '+919876543210', message: messageWithHtml });
          const res  = makeRes();
          const next = makeNext();

          webhookValidator(req, res, next);

          // Validator must pass (valid phone + non-empty message after strip)
          // IF the sanitized message is non-empty, next() should be called
          // and req.body.message must have no HTML angle brackets
          const sanitized = req.body.message;

          if (next.wasCalled()) {
            // next() was called — sanitized message must contain no HTML tags
            const hasAngleBracket = sanitized.includes('<') || sanitized.includes('>');
            return !hasAngleBracket;
          } else {
            // If next() wasn't called, the sanitized message was empty (all tags, no text)
            // That is still correct behavior — 422 is expected for empty-after-strip
            return res.getCode() === 422;
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  it('3 — Known HTML tags are stripped: <b>, <script>, <img>', () => {
    // Feature: whatsapp-automation-ready, Property 3: Message sanitization removes HTML
    const cases = [
      '<b>hello</b>',
      '<script>alert("xss")</script>hello',
      '<img src="x" onerror="alert(1)"/>hello',
      '<p>paragraph text</p>',
    ];

    for (const messageWithHtml of cases) {
      const req  = makeReq({ phone: '+919876543210', message: messageWithHtml });
      const res  = makeRes();
      const next = makeNext();

      webhookValidator(req, res, next);

      if (next.wasCalled()) {
        expect(req.body.message).not.toContain('<');
        expect(req.body.message).not.toContain('>');
      }
    }
  });

  it('3 — Valid message without HTML passes through and calls next()', () => {
    // Feature: whatsapp-automation-ready, Property 3: Message sanitization removes HTML
    const req  = makeReq({ phone: '+919876543210', message: 'I need a modular kitchen' });
    const res  = makeRes();
    const next = makeNext();

    webhookValidator(req, res, next);

    expect(next.wasCalled()).toBe(true);
    expect(req.body.message).toBe('I need a modular kitchen');
    expect(res.getCode()).toBeUndefined();
  });
});
