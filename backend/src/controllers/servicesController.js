'use strict';

const Service = require('../models/Service');
const { cloudinary } = require('../config/cloudinary');
const { generateSlug } = require('../utils/slug');

/**
 * Extracts a Cloudinary public_id from a secure URL.
 *
 * Cloudinary URLs follow this pattern:
 *   https://res.cloudinary.com/<cloud>/image/upload/<version>/<folder>/<filename>.<ext>
 *
 * The public_id is everything after "/upload/<optional-version>/" up to (but not
 * including) the file extension.
 *
 * @param {string} url - Cloudinary secure URL
 * @returns {string|null} public_id or null when URL is not a valid Cloudinary URL
 */
function extractPublicId(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)$/);
  if (!match) return null;
  const withoutExt = match[1].replace(/\.[^/.]+$/, '');
  return withoutExt || null;
}

// ---------------------------------------------------------------------------
// GET /api/v1/services
// Public — returns all active services sorted by order asc, then createdAt desc.
// ---------------------------------------------------------------------------

/**
 * getAllServices
 *
 * 200: [Service, ...]
 */
const getAllServices = async (req, res, next) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    return res.status(200).json(services);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// GET /api/v1/services/admin
// Protected (verifyToken) — returns ALL services regardless of isActive.
// ---------------------------------------------------------------------------

/**
 * getAllServicesAdmin
 *
 * 200: [Service, ...]
 */
const getAllServicesAdmin = async (req, res, next) => {
  try {
    const services = await Service.find({}).sort({ order: 1, createdAt: -1 });
    return res.status(200).json(services);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// GET /api/v1/services/:slug
// Public — returns a single service document by slug.
// ---------------------------------------------------------------------------

/**
 * getServiceBySlug
 *
 * 200: Service
 * 404: { message: "Service not found" }
 */
const getServiceBySlug = async (req, res, next) => {
  try {
    const service = await Service.findOne({ slug: req.params.slug });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return res.status(200).json(service);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// GET /api/v1/services/:slug/media
// flexAuth (JWT or API key) — returns only images and videoUrl for n8n.
// ---------------------------------------------------------------------------

/**
 * getServiceMedia
 *
 * 200: { images, videoUrl }
 * 404: { message: "Service not found" }
 */
const getServiceMedia = async (req, res, next) => {
  try {
    const service = await Service.findOne({ slug: req.params.slug }).select('images videoUrl');
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return res.status(200).json({ images: service.images, videoUrl: service.videoUrl });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// POST /api/v1/services
// Protected (verifyToken) — create a new service.
//
// Expects multipart/form-data with:
//   - fields: title, slug?, category, shortDescription, fullDescription,
//             pricingRange?, benefits? (JSON string), videoUrl?, order?, isActive?
//   - file:   "heroBanner"  (single, optional)
//   - files:  "images"      (multiple, optional)
// ---------------------------------------------------------------------------

/**
 * createService
 *
 * 201: Service
 * 409: { message: "Slug already exists" }
 */
const createService = async (req, res, next) => {
  try {
    // 1. Log File received
    console.log('✓ File received:', {
      heroBanner: req.files?.heroBanner?.[0] ? {
        originalname: req.files.heroBanner[0].originalname,
        mimetype: req.files.heroBanner[0].mimetype,
        size: req.files.heroBanner[0].size
      } : null,
      imagesCount: req.files?.images?.length || 0
    });

    // Extract uploaded file URLs from multer-storage-cloudinary
    // multer-storage-cloudinary sets file.path = secure_url
    const heroBannerUrl = req.files?.heroBanner?.[0]?.path || '';
    const imageUrls = req.files?.images?.map((f) => f.path) || [];

    // 2. Log Uploaded to Cloudinary
    console.log('✓ Uploaded to Cloudinary:', {
      heroBannerUrl,
      imageUrls
    });

    // Auto-generate slug from title if not provided
    const slug = req.body.slug
      ? req.body.slug
      : generateSlug(req.body.title);

    // Parse benefits from JSON string (form data sends arrays as strings)
    let benefits = req.body.benefits;
    if (typeof benefits === 'string') {
      try {
        benefits = JSON.parse(benefits);
      } catch {
        // If it's not valid JSON, treat it as a single-item array
        benefits = [benefits];
      }
    }

    const service = await Service.create({
      title:            req.body.title,
      slug,
      category:         req.body.category,
      shortDescription: req.body.shortDescription,
      fullDescription:  req.body.fullDescription,
      pricingRange:     req.body.pricingRange,
      benefits:         benefits || [],
      heroBanner:       heroBannerUrl,
      images:           imageUrls,
      videoUrl:         req.body.videoUrl || '',
      isActive:         req.body.isActive !== undefined ? req.body.isActive : true,
      order:            req.body.order !== undefined ? Number(req.body.order) : 0,
    });

    // 3. Log MongoDB document created
    console.log('✓ MongoDB document created:', service.toObject());

    // 4. Log Response returned
    console.log('✓ Response returned:', { status: 201, body: service.toObject() });

    return res.status(201).json(service);
  } catch (err) {
    // Duplicate slug — MongoDB unique index violation
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Slug already exists' });
    }
    next(err);
  }
};

// ---------------------------------------------------------------------------
// PUT /api/v1/services/:id
// Protected (verifyToken) — update an existing service.
//
// New uploaded files are appended to existing arrays (not replaced).
// ---------------------------------------------------------------------------

/**
 * updateService
 *
 * 200: Service (updated)
 * 404: { message: "Service not found" }
 */
const updateService = async (req, res, next) => {
  try {
    // 1. Log File received
    console.log('✓ File received:', {
      heroBanner: req.files?.heroBanner?.[0] ? {
        originalname: req.files.heroBanner[0].originalname,
        mimetype: req.files.heroBanner[0].mimetype,
        size: req.files.heroBanner[0].size
      } : null,
      imagesCount: req.files?.images?.length || 0
    });

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Build update object from body fields
    const {
      title, slug, category, shortDescription, fullDescription,
      pricingRange, videoUrl, isActive, order,
    } = req.body;

    let benefits = req.body.benefits;
    if (typeof benefits === 'string') {
      try {
        benefits = JSON.parse(benefits);
      } catch {
        benefits = [benefits];
      }
    }

    const updates = {};
    if (title             !== undefined) updates.title             = title;
    if (slug              !== undefined) updates.slug              = slug;
    if (category          !== undefined) updates.category          = category;
    if (shortDescription  !== undefined) updates.shortDescription  = shortDescription;
    if (fullDescription   !== undefined) updates.fullDescription   = fullDescription;
    if (pricingRange      !== undefined) updates.pricingRange      = pricingRange;
    if (benefits          !== undefined) updates.benefits          = benefits;
    if (videoUrl          !== undefined) updates.videoUrl          = videoUrl;
    if (isActive          !== undefined) updates.isActive          = isActive;
    if (order             !== undefined) updates.order             = Number(order);

    // Append new heroBanner if uploaded
    if (req.files?.heroBanner?.[0]?.path) {
      updates.heroBanner = req.files.heroBanner[0].path;
    }

    // Append new images to existing array if uploaded
    if (req.files?.images?.length) {
      const newImageUrls = req.files.images.map((f) => f.path);
      updates.images = [...service.images, ...newImageUrls];
    }

    // 2. Log Uploaded to Cloudinary
    console.log('✓ Uploaded to Cloudinary:', {
      heroBannerUrl: req.files?.heroBanner?.[0]?.path || null,
      newImageUrls: req.files?.images?.map((f) => f.path) || []
    });

    const updated = await Service.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    // 3. Log MongoDB document created (updated)
    console.log('✓ MongoDB document updated:', updated.toObject());

    // 4. Log Response returned
    console.log('✓ Response returned:', { status: 200, body: updated.toObject() });

    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// PATCH /api/v1/services/:id/toggle
// Protected (verifyToken) — toggle the isActive flag.
// ---------------------------------------------------------------------------

/**
 * toggleActive
 *
 * 200: Service (updated)
 * 404: { message: "Service not found" }
 */
const toggleActive = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const updated = await Service.findByIdAndUpdate(
      req.params.id,
      { isActive: !service.isActive },
      { returnDocument: 'after', runValidators: true }
    );

    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// DELETE /api/v1/services/:id
// Protected (verifyToken) — delete service and all associated Cloudinary assets.
//
// Cloudinary deletions use Promise.allSettled so partial failures do not
// block the MongoDB document removal.
// ---------------------------------------------------------------------------

/**
 * deleteService
 *
 * 200: { message: "Service deleted" }
 * 404: { message: "Service not found" }
 */
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Collect all Cloudinary URLs for this service
    const allUrls = [service.heroBanner, ...service.images].filter(Boolean);

    // Extract public IDs and destroy each asset; allSettled means failures don't abort
    const destroyPromises = allUrls.map((url) => {
      const publicId = extractPublicId(url);
      if (!publicId) return Promise.resolve();
      return cloudinary.uploader.destroy(publicId).catch((err) => {
        console.error(`[Cloudinary] Failed to destroy asset "${publicId}":`, err.message);
      });
    });

    await Promise.allSettled(destroyPromises);

    // Remove the MongoDB document
    await service.deleteOne();

    return res.status(200).json({ message: 'Service deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllServices,
  getAllServicesAdmin,
  getServiceBySlug,
  getServiceMedia,
  createService,
  updateService,
  toggleActive,
  deleteService,
};
