'use strict';

/**
 * updateSettings.js — Updates specific settings fields in the existing DB document.
 * Run with: node src/utils/updateSettings.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Settings = require('../models/Settings');

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('[update] MONGODB_URI not set'); process.exit(1); }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log('[update] Connected to MongoDB');

  const result = await Settings.findOneAndUpdate(
    {},
    {
      $set: {
        mapsEmbedUrl: 'https://maps.google.com/maps?q=62JG+MFM,+Kargahir,+Kenduadihi,+Bankura,+West+Bengal+722102&t=&z=13&ie=UTF8&iwloc=&output=embed',
        phone: '+91 98765 43210',
        whatsapp: '919876543210',
        email: 'design@mminterior.com',
        address: 'S-45, Phase II, DLF Golf Course Road, Sector 54, Gurugram, HR - 122002',
      }
    },
    { returnDocument: 'after', upsert: true }
  );

  console.log('[update] ✓ Settings updated');
  console.log('[update]   mapsEmbedUrl:', result.mapsEmbedUrl ? 'SET ✓' : 'EMPTY ✗');
  console.log('[update]   phone:', result.phone);
  console.log('[update]   email:', result.email);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => { console.error('[update] Error:', err.message); process.exit(1); });
