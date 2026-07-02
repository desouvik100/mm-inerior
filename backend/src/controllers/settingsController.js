'use strict';

const Settings = require('../models/Settings');

// ---------------------------------------------------------------------------
// GET /api/v1/settings
// Public — return the single Settings document.
// If none exists yet (fresh install), create and return a default document.
// ---------------------------------------------------------------------------

/**
 * getSettings
 *
 * 200: Settings document
 */
const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();

    // First-run: no settings document exists — create one with schema defaults
    if (!settings) {
      settings = await Settings.create({});
    }

    return res.status(200).json(settings);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// PUT /api/v1/settings
// Protected (verifyToken) — merge partial updates into the Settings document.
// Returns the updated document. Creates one if it doesn't exist yet (upsert).
// ---------------------------------------------------------------------------

/**
 * updateSettings
 *
 * Body: partial Settings fields (any subset)
 * 200: Settings document (updated)
 */
const updateSettings = async (req, res, next) => {
  try {
    const updates = req.body;

    const settings = await Settings.findOneAndUpdate(
      {},
      updates,
      { returnDocument: 'after', upsert: true, runValidators: true }
    );
    return res.status(200).json(settings);
  } catch (err) {
    next(err);
  }
};

module.exports = { getSettings, updateSettings };
