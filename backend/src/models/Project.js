'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const ProjectSchema = new Schema({
  title:       { type: String, required: true },
  description: { type: String, required: true },
  location:    { type: String, required: true },
  budgetRange: { type: String },
  timeline:    { type: String, default: '' },
  startDate:   { type: Date },
  endDate:     { type: Date },
  thumbnail:   { type: String, required: true }, // Cloudinary URL
  images:      [{ type: String }],               // Cloudinary URLs
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
