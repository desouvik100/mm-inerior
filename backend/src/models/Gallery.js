'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const GallerySchema = new Schema(
  {
    imageUrl: { type: String, required: true }, // Cloudinary URL
    publicId: { type: String, required: true }, // Cloudinary public_id for deletion
    category: { type: String, required: true },
    alt:      { type: String, default: '' },
    order:    { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gallery', GallerySchema);
