'use strict';

/**
 * Conversation State Manager — Production Quality
 *
 * - State is keyed strictly by customer phone number
 * - Memory store: auto-expires entries after 30 minutes of inactivity
 * - MongoDB store: TTL index handles expiry (86400s, but app-level 30min check also applied)
 */

const ConversationState = require('../models/ConversationState.js');

const STORE = (process.env.CONVERSATION_STATE_STORE || 'memory').toLowerCase();
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

// ─── Memory implementation ────────────────────────────────────────────────────

const memoryStore = new Map();

const memoryImpl = {
  async getState(phone) {
    const entry = memoryStore.get(phone);
    if (!entry) return null;

    // Expire if inactive for > 30 minutes
    const age = Date.now() - new Date(entry.updatedAt).getTime();
    if (age > INACTIVITY_TIMEOUT_MS) {
      memoryStore.delete(phone);
      return null;
    }

    return entry;
  },

  async setState(phone, partialUpdate) {
    const existing = memoryStore.get(phone) || {};
    const updated = {
      ...existing,
      ...partialUpdate,
      phone,
      updatedAt: new Date(),
    };
    memoryStore.set(phone, updated);
    return updated;
  },

  async clearState(phone) {
    memoryStore.delete(phone);
  },
};

// ─── MongoDB implementation ───────────────────────────────────────────────────

const mongoImpl = {
  async getState(phone) {
    const state = await ConversationState.findOne({ phone }).lean();
    if (!state) return null;

    // App-level 30-minute expiry check
    const age = Date.now() - new Date(state.updatedAt).getTime();
    if (age > INACTIVITY_TIMEOUT_MS) {
      await ConversationState.deleteOne({ phone });
      return null;
    }

    return state;
  },

  async setState(phone, partialUpdate) {
    return ConversationState.findOneAndUpdate(
      { phone },
      { $set: { ...partialUpdate, updatedAt: new Date() } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    ).lean();
  },

  async clearState(phone) {
    await ConversationState.deleteOne({ phone });
  },
};

// ─── Select implementation ────────────────────────────────────────────────────

const impl = STORE === 'mongodb' ? mongoImpl : memoryImpl;

if (STORE !== 'memory' && STORE !== 'mongodb') {
  console.warn(
    `[conversationStateManager] WARNING: unknown CONVERSATION_STATE_STORE value "${process.env.CONVERSATION_STATE_STORE}"; falling back to memory`
  );
}

/**
 * Retrieve conversation state for a phone number.
 * Returns null if state is expired or not found.
 * @param {string} phone
 * @returns {Promise<object|null>}
 */
async function getState(phone) {
  return impl.getState(phone);
}

/**
 * Create or update conversation state for a phone number.
 * Always refreshes updatedAt timestamp.
 * @param {string} phone
 * @param {object} partialUpdate
 * @returns {Promise<object>}
 */
async function setState(phone, partialUpdate) {
  return impl.setState(phone, partialUpdate);
}

/**
 * Delete conversation state for a phone number.
 * Next message from this phone starts a fresh conversation.
 * @param {string} phone
 * @returns {Promise<void>}
 */
async function clearState(phone) {
  return impl.clearState(phone);
}

module.exports = { getState, setState, clearState };
