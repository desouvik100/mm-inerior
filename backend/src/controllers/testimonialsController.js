'use strict';

const Testimonial = require('../models/Testimonial');
const { cloudinary } = require('../config/cloudinary');

/**
 * Extracts the Cloudinary public_id from a secure_url string.
 * e.g. "https://res.cloudinary.com/demo/image/upload/v123/mm-interior/testimonials/abc.jpg"
 * → "mm-interior/testimonials/abc"
 *
 * Returns null if the URL is empty or cannot be parsed.
 *
 * @param {string} url - Cloudinary secure URL
 * @returns {string|null}
 */
function extractPublicId(url) {
  if (!url) return null;
  try {
    // Match everything after /upload/<optional version segment>/
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/**
 * GET /api/v1/testimonials
 * Public — return all active (isActive=true) testimonials sorted by rating descending.
 *
 * 200: [{ _id, customerName, rating, reviewText, customerImage, videoUrl, isActive, createdAt, updatedAt }]
 */
const getAllTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find({ isActive: true }).sort({ rating: -1 });
    return res.status(200).json(testimonials);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/testimonials/:id
 * Public — return a single testimonial by its MongoDB _id.
 *
 * 200: { testimonial document }
 * 404: { message: "Testimonial not found" }
 */
const getTestimonialById = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    return res.status(200).json(testimonial);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/testimonials
 * Protected (verifyToken) — create a new testimonial.
 * Optionally accepts a customerImage via Cloudinary upload (req.file from multer).
 *
 * Body: { customerName, rating, reviewText, videoUrl?, isActive? }
 * File:  customerImage (optional, handled by multer-storage-cloudinary)
 * 201: { created testimonial document }
 */
const createTestimonial = async (req, res, next) => {
  try {
    // 1. Log File received
    console.log('✓ File received:', {
      customerImage: req.file ? {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      } : null
    });

    const { customerName, rating, reviewText, videoUrl, isActive } = req.body;

    const testimonialData = {
      customerName,
      rating: Number(rating),
      reviewText,
    };

    if (videoUrl !== undefined) testimonialData.videoUrl = videoUrl;
    if (isActive !== undefined) testimonialData.isActive = isActive;

    // If a customer image was uploaded via multer-storage-cloudinary, use its secure URL
    if (req.file?.path) {
      testimonialData.customerImage = req.file.path;
    }

    // 2. Log Uploaded to Cloudinary
    console.log('✓ Uploaded to Cloudinary:', {
      customerImage: req.file?.path || null
    });

    const testimonial = await Testimonial.create(testimonialData);

    // 3. Log MongoDB document created
    console.log('✓ MongoDB document created:', testimonial.toObject());

    // 4. Log Response returned
    console.log('✓ Response returned:', { status: 201, body: testimonial.toObject() });

    return res.status(201).json(testimonial);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/testimonials/:id
 * Protected (verifyToken) — update an existing testimonial.
 * Replaces customerImage if a new file is uploaded.
 *
 * Body: { customerName?, rating?, reviewText?, videoUrl?, isActive? }
 * File:  customerImage (optional)
 * 200: { updated testimonial document }
 * 404: { message: "Testimonial not found" }
 */
const updateTestimonial = async (req, res, next) => {
  try {
    // 1. Log File received
    console.log('✓ File received:', {
      customerImage: req.file ? {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      } : null
    });

    const { customerName, rating, reviewText, videoUrl, isActive } = req.body;

    // Build only the fields that were provided
    const updates = {};
    if (customerName !== undefined) updates.customerName = customerName;
    if (rating !== undefined) updates.rating = Number(rating);
    if (reviewText !== undefined) updates.reviewText = reviewText;
    if (videoUrl !== undefined) updates.videoUrl = videoUrl;
    if (isActive !== undefined) updates.isActive = isActive;

    // If a new image file was uploaded, replace the customerImage URL
    if (req.file?.path) {
      updates.customerImage = req.file.path;
    }

    // 2. Log Uploaded to Cloudinary
    console.log('✓ Uploaded to Cloudinary:', {
      customerImage: req.file?.path || null
    });

    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    // 3. Log MongoDB document created (updated)
    console.log('✓ MongoDB document updated:', testimonial.toObject());

    // 4. Log Response returned
    console.log('✓ Response returned:', { status: 200, body: testimonial.toObject() });

    return res.status(200).json(testimonial);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/testimonials/:id
 * Protected (verifyToken) — delete a testimonial and attempt to clean up its
 * Cloudinary image. Cloudinary errors are logged but do not abort the delete.
 *
 * 200: { message: "Testimonial deleted successfully" }
 * 404: { message: "Testimonial not found" }
 */
const deleteTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    // Attempt to destroy the Cloudinary image if one exists
    if (testimonial.customerImage) {
      const publicId = extractPublicId(testimonial.customerImage);
      if (publicId) {
        try {
          await cloudinary.uploader.destroy(publicId);
        } catch (cloudinaryErr) {
          // Log but do not fail — document deletion proceeds regardless
          console.error(
            `[testimonialsController] Failed to delete Cloudinary image "${publicId}":`,
            cloudinaryErr.message
          );
        }
      }
    }

    await testimonial.deleteOne();
    return res.status(200).json({ message: 'Testimonial deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllTestimonials,
  getTestimonialById,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
};
