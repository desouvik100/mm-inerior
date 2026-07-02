'use strict';

/**
 * Greeting Detector — Production Quality
 * Classifies messages as greetings or conversation reset triggers.
 */

// Words that should always start a fresh conversation
const RESET_WORDS = ['menu', 'start', 'restart', 'reset'];

const GREETING_WORDS = [
  'hi',
  'hello',
  'hey',
  'good morning',
  'good evening',
  'good afternoon',
  'good night',
  'namaste',
  'hlo',
  'hii',
  'hiii',
  'hai',
];

/**
 * Returns true if the message is a greeting or conversation reset trigger.
 * @param {string} message
 * @returns {boolean}
 */
function isGreeting(message) {
  if (typeof message !== 'string') return false;

  const normalized = message.trim().toLowerCase();
  if (!normalized) return false;

  // Exact match against reset words
  if (RESET_WORDS.includes(normalized)) return true;

  // Exact match against greeting words
  if (GREETING_WORDS.includes(normalized)) return true;

  // Substring match for short single-word greetings (hi, hey, hello)
  const shortGreetings = ['hi', 'hey', 'hello', 'hii', 'hlo', 'hai'];
  for (const word of shortGreetings) {
    if (normalized === word || normalized.startsWith(word + ' ')) return true;
  }

  return false;
}

/**
 * Returns true if the message is a conversation reset command.
 * @param {string} message
 * @returns {boolean}
 */
function isResetTrigger(message) {
  if (typeof message !== 'string') return false;
  const normalized = message.trim().toLowerCase();
  return RESET_WORDS.includes(normalized);
}

module.exports = { isGreeting, isResetTrigger, GREETING_WORDS, RESET_WORDS };
