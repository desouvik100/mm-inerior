'use strict';

const Gallery = require('../models/Gallery');
const { cloudinary } = require('../config/cloudinary');

/**
 * GET /api/v1/gallery
 * Returns all gallery items, optionally filtered by category.
 * Query params:
 *   ?category=X  — filter by exact category value
 */
const getGallery = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const items = await Gallery.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/gallery
 * Batch-uploads images (via multer-cloudinary) and creates one Gallery document per file.
 * req.files is set by the multer upload middleware (array of files).
 * Each file has:
 *   file.path     — Cloudinary secure_url
 *   file.filename — Cloudinary public_id
 * Body fields (applied to every uploaded image):
 *   category (required), alt (optional), order (optional)
 */
const uploadImages = async (req, res, next) => {
  try {
    // 1. Log File received
    console.log('✓ File received:', {
      filesCount: req.files?.length || 0,
      files: req.files?.map((f) => ({ originalname: f.originalname, mimetype: f.mimetype, size: f.size })) || []
    });

    if (!req.files || req.files.length === 0) {
      const err = new Error('No files were uploaded');
      err.statusCode = 400;
      return next(err);
    }

    const { category, alt = '', order = 0 } = req.body;

    if (!category) {
      const err = new Error('category is required');
      err.statusCode = 400;
      return next(err);
    }

    const docs = req.files.map((file) => ({
      imageUrl: file.path,       // Cloudinary secure_url
      publicId: file.filename,   // Cloudinary public_id
      category,
      alt,
      order: Number(order),
    }));

    // 2. Log Uploaded to Cloudinary
    console.log('✓ Uploaded to Cloudinary:', {
      imageUrls: req.files.map((f) => f.path)
    });

    const created = await Gallery.insertMany(docs);

    // 3. Log MongoDB document created
    console.log('✓ MongoDB document created:', created.map((d) => d.toObject()));

    // 4. Log Response returned
    console.log('✓ Response returned:', { status: 201, body: created.map((d) => d.toObject()) });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/gallery/:id
 * Updates mutable metadata fields: category, alt, order.
 */
const updateGallery = async (req, res, next) => {
  try {
    const { category, alt, order } = req.body;

    const updated = await Gallery.findByIdAndUpdate(
      req.params.id,
      { category, alt, order },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      const err = new Error('Gallery item not found');
      err.statusCode = 404;
      return next(err);
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/gallery/:id
 * Destroys the Cloudinary image by publicId, then deletes the MongoDB document.
 * If the Cloudinary deletion fails, the error is logged but the document is still deleted
 * (orphan media is acceptable per design spec).
 */
const deleteGalleryItem = async (req, res, next) => {
  try {
    const gallery = await Gallery.findById(req.params.id);

    if (!gallery) {
      const err = new Error('Gallery item not found');
      err.statusCode = 404;
      return next(err);
    }

    // Attempt Cloudinary deletion; log failure but don't block document removal.
    // Skip for seeded placeholder publicIds that don't exist in Cloudinary.
    if (gallery.publicId && !gallery.publicId.startsWith('seed/')) {
      try {
        await cloudinary.uploader.destroy(gallery.publicId);
      } catch (cloudinaryErr) {
        console.error(
          `Failed to delete Cloudinary asset "${gallery.publicId}":`,
          cloudinaryErr.message
        );
      }
    }

    await gallery.deleteOne();
    res.json({ message: 'Gallery item deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getGallery, uploadImages, updateGallery, deleteGalleryItem };
