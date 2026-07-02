'use strict';

const webhookCache         = require('../../shared/cache/webhookCache.js');
const serviceResolverService = require('../services/serviceResolverService.js');
const handoverService      = require('../services/handoverService.js');
const leadService          = require('../../leads/services/leadService.js');
const notificationService  = require('../../notifications/services/notificationService.js');
const siteVisitService     = require('../../siteVisits/services/siteVisitService.js');
const WhatsAppLead         = require('../../leads/models/WhatsAppLead.js');
const payloadAdapter       = require('../adapters/payloadAdapter.js');
const botEngine            = require('../services/botEngine.js');

/**
 * GET /api/whatsapp/webhook
 *
 * Handles Meta's webhook verification challenge.
 *
 * Meta sends: GET /webhook?hub.mode=subscribe&hub.verify_token=...&hub.challenge=...
 * - When hub.mode === 'subscribe' AND hub.verify_token matches WEBHOOK_VERIFY_TOKEN:
 *     respond with HTTP 200 and the plain-text challenge value.
 * - Otherwise: respond with HTTP 403.
 *
 * Requirements: 6.1, 6.2
 */
function verifyChallenge(req, res) {
  const mode        = req.query['hub.mode'];
  const verifyToken = req.query['hub.verify_token'];
  const challenge   = req.query['hub.challenge'];

  const expectedToken = process.env.WEBHOOK_VERIFY_TOKEN;

  if (mode === 'subscribe' && expectedToken && verifyToken === expectedToken) {
    return res.status(200).send(challenge);
  }

  return res.status(403).end();
}

/**
 * POST /api/whatsapp/webhook
 *
 * Flow:
 *  1. Check TTL cache — return early on hit
 *  2. Check lead automationStatus — honour Human Controlled flag
 *  3. Check handover trigger phrases via handoverService
 *  4. Check booking intent via siteVisitService.isBookingIntent
 *  5. Resolve service response via serviceResolverService
 *  6. Upsert lead; create notification if new lead
 *  7. Cache and return response
 *
 * Requirements: 1.1, 1.2, 1.8, 4.1, 4.3, 5.2, 5.3, 6.3, 6.4, 6.9, 6.10, 6.11, 7.1, 13.1, 13.3
 */
async function handleIncoming(req, res, next) {
  try {
    // ── 0. Payload adaptation ────────────────────────────────────────────────
    const internalMessage = payloadAdapter.adapt(req.body);
    if (internalMessage === null) return res.status(200).json({ status: 'ignored' });
    const { phone, message, customerName } = internalMessage;

    // ── Meta direct mode (WHATSAPP_TOKEN set) → BotEngine handles everything ──
    if (process.env.WHATSAPP_TOKEN) {
      await botEngine.process(internalMessage);
      return res.status(200).json({ status: 'ok' });
    }

    // ── 1. Cache check ──────────────────────────────────────────────────────
    const cacheKey = webhookCache.buildKey(phone, message);
    const cached   = webhookCache.get(cacheKey);
    if (cached) return res.status(200).json(cached);

    // ── 2. Human Controlled check ────────────────────────────────────────────
    const existingLead = await WhatsAppLead.findOne({ phone }).lean();
    if (existingLead?.automationStatus === 'Human Controlled') {
      return res.status(200).json({
        type: 'handover',
        message: 'Human agent is handling this conversation',
      });
    }

    // ── 3. Handover trigger phrase (Req 5.2, 5.3) ────────────────────────────
    if (handoverService.isHandoverTrigger(message)) {
      if (existingLead) {
        await leadService.setHumanControlled(existingLead._id.toString());
      }
      return res.status(200).json({
        type: 'handover',
        message: 'Human agent is handling this conversation',
      });
    }

    // ── 4. Booking intent (Req 13.1, 13.3) ──────────────────────────────────
    if (siteVisitService.isBookingIntent(message)) {
      // Extract a date if present in the message
      let requestedDate = null;
      const words = message.split(/\s+/);
      for (const word of words) {
        const d = new Date(word);
        if (!isNaN(d.getTime()) && word.length >= 4) { requestedDate = d; break; }
      }

      // Upsert lead first so we have a leadId
      const { lead: bookingLead } = await leadService.upsertFromWebhook({
        phone,
        interestedService: '',
        source: 'WhatsApp',
      });

      const isNewVisit = !(await require('../../siteVisits/repositories/siteVisitRepository.js').findActiveByPhone(phone));

      await siteVisitService.upsertSiteVisit({
        phone,
        leadId: bookingLead._id,
        requestedDate,
        notes: message,
      });

      // Req 13.8 — update lead status to 'Contacted' on first site visit
      if (isNewVisit) {
        await leadService.updateLead(bookingLead._id.toString(), {
          status: 'Contacted',
          latestInteractionTime: new Date(),
        });
      }

      const siteVisitResponse = {
        type: 'site_visit_confirmation',
        title: 'Site Visit Scheduled',
        description: 'Your site visit has been booked! We will confirm the date shortly.',
        requestedDate: requestedDate ? requestedDate.toISOString() : null,
        buttons: ['Confirm Visit', 'Choose Different Date', 'Talk to Designer'],
      };
      webhookCache.set(cacheKey, siteVisitResponse);
      return res.status(200).json(siteVisitResponse);
    }

    // ── 5. Resolve service response ──────────────────────────────────────────
    const response = await serviceResolverService.resolve(message);

    // ── 6. Upsert lead + notification ────────────────────────────────────────
    const { lead, isNew } = await leadService.upsertFromWebhook({
      phone,
      interestedService: response.title || '',
      source: 'WhatsApp',
    });

    if (isNew) {
      notificationService.createForLead(lead).catch((err) =>
        console.error('[webhookController] notification failed:', err.message)
      );
    }

    // ── 7. Cache and return ──────────────────────────────────────────────────
    webhookCache.set(cacheKey, response);
    return res.status(200).json(response);

  } catch (err) {
    if (err instanceof payloadAdapter.ValidationError) {
      return res.status(422).json({ message: 'Validation failed', errors: err.errors });
    }
    next(err);
  }
}

module.exports = { verifyChallenge, handleIncoming };