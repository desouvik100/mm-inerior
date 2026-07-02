'use strict';

/**
 * whatsappConfig.js
 * Centralises all Meta WhatsApp Cloud API environment configuration.
 * On module load, checks for required env vars and logs a WARNING for each missing one.
 * Requirements: 6.5
 */

const REQUIRED_VARS = [
  'WHATSAPP_TOKEN',
  'WHATSAPP_PHONE_NUMBER_ID',
  'WHATSAPP_APP_SECRET',
  'WEBHOOK_VERIFY_TOKEN',
];

REQUIRED_VARS.forEach((varName) => {
  if (!process.env[varName]) {
    console.warn(`[whatsappConfig] WARNING: ${varName} is not set`);
  }
});

const token         = process.env.WHATSAPP_TOKEN          || '';
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
const appSecret     = process.env.WHATSAPP_APP_SECRET      || '';
const verifyToken   = process.env.WEBHOOK_VERIFY_TOKEN     || '';
const stateStore    = process.env.CONVERSATION_STATE_STORE || 'memory';

/**
 * Returns true when all four required WhatsApp env vars are present.
 * @returns {boolean}
 */
function isConfigured() {
  return REQUIRED_VARS.every((varName) => Boolean(process.env[varName]));
}

module.exports = {
  token,
  phoneNumberId,
  appSecret,
  verifyToken,
  stateStore,
  isConfigured,
};
