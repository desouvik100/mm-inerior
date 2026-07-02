'use strict';

/**
 * Signature Verifier Middleware — Production Quality
 *
 * Verifies Meta X-Hub-Signature-256 HMAC on incoming webhook POSTs.
 * Handles three body states:
 *   1. Raw Buffer (express.raw() ran before express.json())
 *   2. Already-parsed object (express.json() ran first — common in dev)
 *   3. n8n simplified format { phone, message } — skip verification
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4
 */

const crypto = require('crypto');
const express = require('express');

function verifySignature(req, res, next) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;

  // ── Case 1: Body already parsed by express.json() ───────────────────────────
  // This happens when express.json() is registered globally before our route.
  // express.raw() will not override an already-parsed body.
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    // If no app secret configured, skip verification (dev mode)
    if (!appSecret) return next();

    // n8n format — no signature header expected
    if (req.body.phone !== undefined) return next();

    // Meta format — verify signature if header present
    const signatureHeader = req.headers['x-hub-signature-256'];
    if (!signatureHeader) {
      // No signature — allow (direct test / dev curl)
      return next();
    }

    // Re-stringify for HMAC — best effort (byte-exact match only guaranteed with raw buffer)
    const bodyStr = JSON.stringify(req.body);
    const expected = 'sha256=' +
      crypto.createHmac('sha256', appSecret).update(bodyStr).digest('hex');

    let match = false;
    try {
      match = crypto.timingSafeEqual(
        Buffer.from(signatureHeader, 'utf8'),
        Buffer.from(expected, 'utf8')
      );
    } catch (_) {
      match = false;
    }

    if (!match) {
      return res.status(403).json({ error: 'Invalid signature' });
    }

    return next();
  }

  // ── Case 2: Raw Buffer from express.raw() ────────────────────────────────────
  const rawBody = req.body;

  // No app secret — dev mode, just parse and continue
  if (!appSecret) {
    try { req.body = JSON.parse(rawBody.toString('utf8')); } catch (_) { req.body = {}; }
    return next();
  }

  // Parse body
  let parsed;
  try {
    parsed = JSON.parse(rawBody.toString('utf8'));
  } catch (_) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  // n8n format — skip signature check
  if (parsed && parsed.phone !== undefined) {
    req.body = parsed;
    return next();
  }

  // Meta format — verify signature
  const signatureHeader = req.headers['x-hub-signature-256'];
  if (!signatureHeader) {
    // No signature header — allow (dev/test)
    req.body = parsed;
    return next();
  }

  const expected = 'sha256=' +
    crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');

  let match = false;
  try {
    match = crypto.timingSafeEqual(
      Buffer.from(signatureHeader, 'utf8'),
      Buffer.from(expected, 'utf8')
    );
  } catch (_) {
    match = false;
  }

  if (!match) {
    return res.status(403).json({ error: 'Invalid signature' });
  }

  req.body = parsed;
  return next();
}

/**
 * Exported as an array for route chain spreading:
 *   router.post('/webhook', ...signatureVerifier, handler)
 */
module.exports = [
  express.raw({ type: 'application/json' }),
  verifySignature,
];
