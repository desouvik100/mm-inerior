'use strict';

const TRIGGER_PHRASES = [
  'human',
  'agent',
  'call me',
  'owner',
  'talk to designer',
  'custom design',
  'interior designer',
];

/**
 * Returns true if the message exactly matches one of the trigger phrases
 * (case-insensitive, after trimming whitespace).
 * @param {string} message
 * @returns {boolean}
 */
function isHandoverTrigger(message) {
  const normalized = (message || '').trim().toLowerCase();
  return TRIGGER_PHRASES.includes(normalized);
}

module.exports = { isHandoverTrigger, TRIGGER_PHRASES };
