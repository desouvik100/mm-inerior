'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const SettingsSchema = new Schema({
  // Hero
  heroSlides: [{
    imageUrl: { type: String },
    title:    { type: String },
    subtitle: { type: String },
  }],
  // About
  aboutText:        { type: String },
  missionStatement: { type: String },
  aboutImages:      [{ type: String }],
  // Contact
  phone:        { type: String },
  whatsapp:     { type: String },
  email:        { type: String },
  address:      { type: String },
  mapsEmbedUrl: { type: String },
  // Footer
  footerTagline: { type: String },
  copyrightText: { type: String },
  socialLinks: {
    facebook:  { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube:   { type: String, default: '' },
    pinterest: { type: String, default: '' },
  },
}, { timestamps: true });

module.exports = mongoose.model('Settings', SettingsSchema);
