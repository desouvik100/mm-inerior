/**
 * webhookHandler.js
 * Express router handling incoming webhook POST requests from n8n automation.
 *
 * This is a scaffolding module — it receives and logs webhook payloads.
 * Actual WhatsApp message delivery is handled externally by n8n.
 */

const express = require('express');
const { serviceInquiryTemplate, quotationTemplate, generalInquiryTemplate } = require('./messageTemplates');

const router = express.Router();

/**
 * POST /
 * Accepts a JSON payload from n8n (e.g. { event, lead, serviceName, customerName })
 * Logs the payload and the relevant message template for debugging purposes.
 * Responds with { success: true, message: "Webhook received" }.
 */
router.post('/', (req, res) => {
  const payload = req.body;

  console.log('[webhookHandler] Incoming n8n webhook payload:', JSON.stringify(payload, null, 2));

  const { event, lead, serviceName, customerName } = payload;

  // Log which template would be used for the given event type
  if (event === 'service_inquiry' && serviceName && customerName) {
    const template = serviceInquiryTemplate(serviceName, customerName);
    console.log(`[webhookHandler] Template for event "${event}":`, template);
  } else if (event === 'quotation_request' && lead) {
    const template = quotationTemplate(lead);
    console.log(`[webhookHandler] Template for event "${event}":`, template);
  } else if (event === 'general_inquiry' && customerName) {
    const template = generalInquiryTemplate(customerName);
    console.log(`[webhookHandler] Template for event "${event}":`, template);
  } else {
    console.log(`[webhookHandler] No specific template matched for event: "${event}"`);
  }

  return res.status(200).json({ success: true, message: 'Webhook received' });
});

module.exports = router;
