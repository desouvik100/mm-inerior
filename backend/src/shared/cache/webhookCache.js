'use strict';

const NodeCache = require('node-cache');

/**
 * TTL cache for webhook responses.
 * stdTTL: 60s — cached entries expire after 60 seconds (Req 11.1, 11.3)
 * checkperiod: 10s — stale-entry cleanup runs every 10 seconds
 */
const cache = new NodeCache({ stdTTL: 60, checkperiod: 10 });

/**
 * Build a consistent cache key from a { phone, message } pair.
 * @param {string} phone
 * @param {string} message
 * @returns {string}
 */
function buildKey(phone, message) {
  return JSON.stringify({ phone, message });
}

/**
 * Retrieve a cached value by its { phone, message } key.
 * Returns the cached value, or undefined on a miss.
 * @param {string} key - pre-built JSON string key
 * @returns {any|undefined}
 */
function get(key) {
  return cache.get(key);
}

/**
 * Store a value in the cache under the given key.
 * Uses the instance-level stdTTL (60s) unless overridden.
 * @param {string} key - pre-built JSON string key
 * @param {any} value
 * @returns {boolean} true on success
 */
function set(key, value) {
  return cache.set(key, value);
}

/**
 * Remove a specific entry from the cache, forcing a fresh MongoDB
 * query on the next matching request (Req 11.1, 11.3).
 * @param {string} key - pre-built JSON string key
 * @returns {number} number of deleted entries
 */
function del(key) {
  return cache.del(key);
}

module.exports = { buildKey, get, set, del };
