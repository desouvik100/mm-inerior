'use strict';

const sanitizeHtml = require('sanitize-html');

class ValidationError extends Error {
  constructor(errors) {
    super('Validation failed');
    this.name = 'ValidationError';
    this.errors = errors;
    this.statusCode = 422;
  }
}

/**
 * Adapt an incoming webhook body (Meta native or n8n/direct format)
 * into a normalised InternalMessage object.
 *
 * @param {object} body - The parsed request body
 * @returns {{ phone: string, message: string, customerName: string } | null}
 * @throws {ValidationError} if phone is absent after extraction
 */
function adapt(body) {
  let phone = '';
  let rawMessage = '';
  let customerName = '';

  // --- Meta native format detection ---
  const metaMessages = body.entry?.[0]?.changes?.[0]?.value?.messages;

  if (metaMessages) {
    // Status update or non-message event — no messages array content
    if (!Array.isArray(metaMessages) || metaMessages.length === 0) {
      return null;
    }

    const msg = metaMessages[0];

    // Only handle text messages; ignore reactions, images, stickers, etc.
    if (msg.type !== 'text') {
      return null;
    }

    phone = msg.from || '';
    rawMessage = msg.text?.body || '';

    const contactName = body.entry?.[0]?.changes?.[0]?.value?.contacts?.[0]?.profile?.name;
    customerName = contactName || ('WA_' + phone.slice(-4));

  } else if (body.phone && body.message) {
    // --- n8n / direct format detection ---
    phone = body.phone;
    rawMessage = body.message;
    customerName = body.customerName || ('WA_' + String(body.phone).slice(-4));

  } else {
    // Neither format matched — treat as ignored event (e.g. status update without messages)
    return null;
  }

  // Validate phone
  if (!phone) {
    throw new ValidationError({ phone: 'phone is required' });
  }

  // Sanitize message: strip all HTML tags and trim
  const message = sanitizeHtml(rawMessage, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();

  // Ignore if sanitized message is empty
  if (!message) {
    return null;
  }

  return { phone, message, customerName };
}

module.exports = { adapt, ValidationError };
