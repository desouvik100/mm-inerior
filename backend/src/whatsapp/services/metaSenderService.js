'use strict';

/**
 * metaSenderService.js
 * Sends WhatsApp messages directly via Meta Graph API v18.0.
 * Uses Node.js built-in `https` module with a keep-alive agent — no external deps.
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6
 */

const https = require('https');
const whatsappConfig = require('../config/whatsappConfig.js');

// Reuse TCP connections across requests (Requirement 17.5)
const keepAliveAgent = new https.Agent({ keepAlive: true });

const META_API_HOST = 'graph.facebook.com';
const META_API_VERSION = 'v18.0';

// ---------------------------------------------------------------------------
// Private helper: POST a JSON payload to the Meta messages endpoint
// ---------------------------------------------------------------------------

/**
 * @param {string} phoneNumberId
 * @param {string} token
 * @param {object} payload
 * @returns {Promise<{ ok: true, data: object } | { error: true, status?: number, body?: string, reason?: string }>}
 */
function postToMeta(phoneNumberId, token, payload) {
  // Guard: missing config (Requirement 8.6)
  if (!token || !phoneNumberId) {
    console.warn('[metaSender] WARNING: WHATSAPP_TOKEN or WHATSAPP_PHONE_NUMBER_ID is not configured');
    return Promise.resolve({ error: true, reason: 'not_configured' });
  }

  const bodyString = JSON.stringify(payload);
  const path = `/${META_API_VERSION}/${phoneNumberId}/messages`;

  const options = {
    hostname: META_API_HOST,
    port: 443,
    path,
    method: 'POST',
    agent: keepAliveAgent,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(bodyString),
    },
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      const chunks = [];

      res.on('data', (chunk) => chunks.push(chunk));

      res.on('end', () => {
        const rawBody = Buffer.concat(chunks).toString('utf8');
        const status = res.statusCode;

        if (status >= 200 && status < 300) {
          let data;
          try {
            data = JSON.parse(rawBody);
          } catch (_) {
            data = rawBody;
          }
          resolve({ ok: true, data });
        } else {
          // Non-2xx — log and return structured error (Requirement 8.4)
          console.error(`[metaSender] error: ${status} ${rawBody}`);
          resolve({ error: true, status, body: rawBody });
        }
      });
    });

    // Network / socket errors — never throw (Requirement 8.4, 8.5, P7)
    req.on('error', (err) => {
      console.error(`[metaSender] network error: ${err.message}`);
      resolve({ error: true, reason: err.message });
    });

    req.write(bodyString);
    req.end();
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Send a plain-text WhatsApp message.
 * Requirement 8.2 (text type)
 *
 * @param {string} phone  Recipient phone number (E.164 format, e.g. "919876543210")
 * @param {string} text   Message body
 * @returns {Promise<object>} Result object — never throws
 */
async function sendText(phone, text) {
  const { token, phoneNumberId } = whatsappConfig;

  const payload = {
    messaging_product: 'whatsapp',
    to: phone,
    type: 'text',
    text: { body: text },
  };

  return postToMeta(phoneNumberId, token, payload);
}

/**
 * Send an interactive button message (up to 3 buttons).
 * Requirement 8.2 (interactive type)
 *
 * @param {string} phone      Recipient phone number
 * @param {string} bodyText   Body text shown above the buttons
 * @param {{ id?: string, title: string }[]} buttons  Array of button descriptors (max 3)
 * @returns {Promise<object>} Result object — never throws
 */
async function sendInteractive(phone, bodyText, buttons) {
  const { token, phoneNumberId } = whatsappConfig;

  const payload = {
    messaging_product: 'whatsapp',
    to: phone,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: bodyText },
      action: {
        buttons: buttons.map((b, i) => ({
          type: 'reply',
          reply: {
            id: b.id || String(i),
            title: b.title,
          },
        })),
      },
    },
  };

  return postToMeta(phoneNumberId, token, payload);
}

/**
 * Send a WhatsApp image message with an optional caption.
 * Requirement 8.2 (image type)
 *
 * @param {string} phone      Recipient phone number
 * @param {string} imageUrl   Publicly accessible image URL
 * @param {string} [caption]  Optional caption text
 * @returns {Promise<object>} Result object — never throws
 */
async function sendImage(phone, imageUrl, caption) {
  const { token, phoneNumberId } = whatsappConfig;

  const payload = {
    messaging_product: 'whatsapp',
    to: phone,
    type: 'image',
    image: {
      link: imageUrl,
      caption: caption || '',
    },
  };

  return postToMeta(phoneNumberId, token, payload);
}

module.exports = { sendText, sendInteractive, sendImage };
