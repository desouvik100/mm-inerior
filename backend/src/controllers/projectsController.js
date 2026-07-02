'use strict';

const Project = require('../models/Project');
const { cloudinary } = require('../config/cloudinary');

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
// GET /api/v1/projects
// Public — returns all projects sorted by createdAt descending.
// ---------------------------------------------------------------------------

/**
 * getAllProjects
 *
 * 200: [Project, ...]
 */
const getAllProjects = async (req, res, next) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    return res.status(200).json(projects);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// GET /api/v1/projects/:id
// Public — returns a single project document by MongoDB _id.
// ---------------------------------------------------------------------------


/**
 * getProjectById
 *
 * 200: Project
 * 404: { message: "Project not found" }
 */
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    return res.status(200).json(project);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// POST /api/v1/projects
// Protected (verifyToken) — create a new project.
//
// Expects multipart/form-data with:
//   - fields: title, description, location, budgetRange?, startDate?, endDate?
//   - file:   "thumbnail"  (single, required)
//   - files:  "images"     (multiple, optional)
// ---------------------------------------------------------------------------

/**
 * createProject
 *
 * 201: Project
 * 400: { message: "Thumbnail image is required" } (when no thumbnail uploaded)
 */
const createProject = async (req, res, next) => {
  try {
    // 1. Log File received
    console.log('✓ File received:', {
      thumbnail: req.files?.thumbnail?.[0] ? {
        originalname: req.files.thumbnail[0].originalname,
        mimetype: req.files.thumbnail[0].mimetype,
        size: req.files.thumbnail[0].size
      } : null,
      imagesCount: req.files?.images?.length || 0
    });

    // multer-storage-cloudinary sets file.path = secure_url
    const thumbnailUrl = req.files?.thumbnail?.[0]?.path;
    if (!thumbnailUrl) {
      return res.status(400).json({ message: 'Thumbnail image is required' });
    }

    const imageUrls = req.files?.images?.map((f) => f.path) || [];

    // 2. Log Uploaded to Cloudinary
    console.log('✓ Uploaded to Cloudinary:', {
      thumbnailUrl,
      imageUrls
    });

    const project = await Project.create({
      title:       req.body.title,
      description: req.body.description,
      location:    req.body.location,
      budgetRange: req.body.budgetRange || '',
      timeline:    req.body.timeline    || '',
      startDate:   req.body.startDate   || undefined,
      endDate:     req.body.endDate     || undefined,
      thumbnail:   thumbnailUrl,
      images:      imageUrls,
    });

    // 3. Log MongoDB document created
    console.log('✓ MongoDB document created:', project.toObject());

    // 4. Log Response returned
    console.log('✓ Response returned:', { status: 201, body: project.toObject() });

    return res.status(201).json(project);
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// PUT /api/v1/projects/:id
// Protected (verifyToken) — update an existing project.
//
// New uploaded files are appended to the existing images array.
// A new thumbnail replaces the old one (old is NOT deleted here — admin
// should manage Cloudinary assets or a separate cleanup step handles it).
// ---------------------------------------------------------------------------

/**
 * updateProject
 *
 * 200: Project (updated)
 * 404: { message: "Project not found" }
 */
const updateProject = async (req, res, next) => {
  try {
    // 1. Log File received
    console.log('✓ File received:', {
      thumbnail: req.files?.thumbnail?.[0] ? {
        originalname: req.files.thumbnail[0].originalname,
        mimetype: req.files.thumbnail[0].mimetype,
        size: req.files.thumbnail[0].size
      } : null,
      imagesCount: req.files?.images?.length || 0
    });

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const {
      title, description, location, budgetRange, timeline, startDate, endDate,
    } = req.body;

    const updates = {};
    if (title       !== undefined) updates.title       = title;
    if (description !== undefined) updates.description = description;
    if (location    !== undefined) updates.location    = location;
    if (budgetRange !== undefined) updates.budgetRange = budgetRange;
    if (timeline    !== undefined) updates.timeline    = timeline;
    if (startDate   !== undefined) updates.startDate   = startDate || null;
    if (endDate     !== undefined) updates.endDate     = endDate   || null;

    // Replace thumbnail if a new one is uploaded
    if (req.files?.thumbnail?.[0]?.path) {
      updates.thumbnail = req.files.thumbnail[0].path;
    }

    // Append new images to existing array if uploaded
    if (req.files?.images?.length) {
      const newImageUrls = req.files.images.map((f) => f.path);
      updates.images = [...project.images, ...newImageUrls];
    }

    // 2. Log Uploaded to Cloudinary
    console.log('✓ Uploaded to Cloudinary:', {
      thumbnailUrl: req.files?.thumbnail?.[0]?.path || null,
      newImageUrls: req.files?.images?.map((f) => f.path) || []
    });

    const updated = await Project.findByIdAndUpdate(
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
// DELETE /api/v1/projects/:id
// Protected (verifyToken) — delete project and all associated Cloudinary assets.
//
// Cloudinary deletions use Promise.allSettled so partial failures do not
// block the MongoDB document removal.
// ---------------------------------------------------------------------------

/**
 * deleteProject
 *
 * 200: { message: "Project deleted" }
 * 404: { message: "Project not found" }
 */
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Collect all Cloudinary URLs for this project (thumbnail + gallery images)
    const allUrls = [project.thumbnail, ...project.images].filter(Boolean);

    // Extract public IDs and destroy each asset; allSettled so failures don't abort
    const destroyPromises = allUrls.map((url) => {
      const publicId = extractPublicId(url);
      if (!publicId) return Promise.resolve();
      return cloudinary.uploader.destroy(publicId).catch((err) => {
        console.error(`[Cloudinary] Failed to destroy asset "${publicId}":`, err.message);
      });
    });

    await Promise.allSettled(destroyPromises);

    // Remove the MongoDB document
    await project.deleteOne();

    return res.status(200).json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
