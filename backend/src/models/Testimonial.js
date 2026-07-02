const mongoose = require('mongoose');

const { Schema } = mongoose;

const TestimonialSchema = new Schema({
  customerName:  { type: String, required: true },
  rating:        { type: Number, required: true, min: 1, max: 5 },
  reviewText:    { type: String, required: true },
  customerImage: { type: String, default: '' }, // Cloudinary URL
  videoUrl:      { type: String, default: '' },
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', TestimonialSchema);
