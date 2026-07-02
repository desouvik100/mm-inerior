'use strict';

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { uploads } = require('../config/cloudinary');
const {
  getAllTestimonials,
  getTestimonialById,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} = require('../controllers/testimonialsController');

// Public routes
router.get('/', getAllTestimonials);
router.get('/:id', getTestimonialById);

// Protected routes (JWT required)
router.post(
  '/',
  verifyToken,
  uploads.testimonials.single('customerImage'),
  createTestimonial
);

router.put(
  '/:id',
  verifyToken,
  uploads.testimonials.single('customerImage'),
  updateTestimonial
);

router.delete('/:id', verifyToken, deleteTestimonial);

module.exports = router;
