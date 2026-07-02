'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const LeadSchema = new Schema({
  name:        { type: String, required: true },
  phone:       { type: String, required: true },
  email:       { type: String, default: '' },
  location:    { type: String, default: '' },
  serviceType: { type: String, default: '' },   // maps to Service.slug
  budget:      { type: String, default: '' },
  description: { type: String, default: '' },
  type:        { type: String, enum: ['quotation', 'contact'], required: true },
  status:      { type: String, enum: ['new', 'in-progress', 'completed', 'cancelled'], default: 'new' },
}, { timestamps: true });

LeadSchema.index({ name: 'text', phone: 'text', email: 'text' });

module.exports = mongoose.model('Lead', LeadSchema);
