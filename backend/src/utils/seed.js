'use strict';

const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

/**
 * Seeds a default admin user if no admin documents exist in the database.
 * Uses SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD environment variables.
 */
async function seedAdmin() {
  try {
    const count = await Admin.countDocuments();
    if (count > 0) {
      console.log('[seed] Admin already exists — skipping seed');
      return;
    }

    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;

    if (!email || !password) {
      console.warn('[seed] SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD not set — skipping seed');
      return;
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    await Admin.create({
      name: 'Admin',
      email,
      passwordHash,
    });

    console.log(`[seed] Default admin created: ${email}`);
  } catch (err) {
    console.error('[seed] Failed to seed admin:', err.message);
  }
}

module.exports = { seedAdmin };
