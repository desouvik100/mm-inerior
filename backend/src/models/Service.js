'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: {
      type: String,
      required: true,
      enum: [
        'false-ceiling',
        'modular-kitchen',
        'wardrobe-design',
        'pvc-panel',
        'wallpaper',
        'tv-unit',
        'bedroom',
        'living-room',
        'office',
        'commercial',
      ],
    },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, required: true },
    pricingRange: { type: String },
    benefits: [{ type: String }],
    heroBanner: { type: String }, // Cloudinary URL
    images: [{ type: String }],   // Cloudinary URLs
    videoUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', ServiceSchema);
