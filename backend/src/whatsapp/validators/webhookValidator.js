'use strict';

const sanitizeHtml = require('sanitize-html');

/**
 * Webhook request validation middleware.
 *
 * Validates and sanitizes the `phone` and `message` fields on the request body
 * before passing control to the next handler.
 *
 * Validation rules:
 *   - phone  : required, must match E.164 format (^\+[1-9]\d{7,14}$)
 *   - message: required (non-empty after trim), HTML-stripped and trimmed
 *
 * On failure returns HTTP 422:
 *   { message: 'Validation failed', errors: { <field>: '<reason>' } }
 *
 * Requirements: 1.5, 1.6, 1.7, 10.1, 10.2
 */
const webhookValidator = (req, res, next) => {
  const { phone, message } = req.body || {};

  // 1. Validate phone presence
  if (!phone || String(phone).trim() === '') {
    return res.status(422).json({
      message: 'Validation failed',
      errors: { phone: 'phone is required' },
    });
  }

  // 2. Validate phone E.164 format
  const e164Regex = /^\+[1-9]\d{7,14}$/;
  if (!e164Regex.test(String(phone).trim())) {
    return res.status(422).json({
      message: 'Validation failed',
      errors: { phone: 'phone must be in E.164 format (+[country][number])' },
    });
  }

  // 3. Validate message presence
  if (!message || String(message).trim() === '') {
    return res.status(422).json({
      message: 'Validation failed',
      errors: { message: 'message is required' },
    });
  }

  // 4. Sanitize message: strip all HTML tags, then trim whitespace
  const sanitized = sanitizeHtml(String(message), {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();

  // 5. Write sanitized value back so downstream handlers see clean input
  req.body.message = sanitized;

  return next();
};

module.exports = webhookValidator;
