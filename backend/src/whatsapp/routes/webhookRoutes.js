'use strict';

const express = require('express');
const webhookRateLimiter = require('../../shared/rateLimiters/webhookRateLimiter.js');
const { verifyChallenge, handleIncoming } = require('../controllers/webhookController.js');
const signatureVerifier = require('../middleware/signatureVerifier.js');

const router = express.Router();

/**
 * GET /webhook — Meta webhook verification challenge
 *
 * verifyChallenge returns HTTP 200 + plain-text challenge on token match,
 * or HTTP 403 on any mismatch.
 * signatureVerifier is NOT applied to GET (no POST body / signature).
 *
 * Requirements: 6.1, 6.2
 */
router.get('/webhook', verifyChallenge);

/**
 * POST /webhook — rate-limited, signature-verified, then handled
 *
 * signatureVerifier is an array [express.raw(), verifySignature]:
 *   - Validates X-Hub-Signature-256 when WHATSAPP_APP_SECRET is set (Req 6.3)
 *   - Skips validation and calls next() when WHATSAPP_APP_SECRET is absent (Req 6.4 — dev mode)
 * webhookRateLimiter returns HTTP 429 on burst.
 * handleIncoming routes to botEngine when WHATSAPP_TOKEN is set (Req 6.10),
 *   falls through to legacy n8n path otherwise (Req 6.11),
 *   and returns { status: 'ignored' } for non-message payloads (Req 6.9).
 *
 * Requirements: 6.3, 6.4, 6.9, 6.10, 6.11
 */
router.post('/webhook', ...signatureVerifier, webhookRateLimiter, handleIncoming);

module.exports = router;
