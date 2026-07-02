const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Initialize Cloudinary SDK from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Common image formats allowed across all upload instances
const imageFormats = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

// Image + video formats for services and projects
const mediaFormats = [...imageFormats, 'mp4', 'mov', 'webm'];

/**
 * Creates a multer upload instance for a given Cloudinary folder.
 * @param {string} folder - Cloudinary folder path under mm-interior/
 * @param {string[]} allowedFormats - Allowed file formats
 * @returns {multer.Multer} Configured multer upload instance
 */
function createUpload(folder, allowedFormats) {
  const storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `mm-interior/${folder}`,
      allowed_formats: allowedFormats,
    },
  });

  return multer({ storage });
}

const uploads = {
  services:     createUpload('services',     mediaFormats),
  projects:     createUpload('projects',     mediaFormats),
  gallery:      createUpload('gallery',      imageFormats),
  testimonials: createUpload('testimonials', imageFormats),
  admin:        createUpload('admin',        imageFormats),
};

module.exports = { cloudinary, uploads };
