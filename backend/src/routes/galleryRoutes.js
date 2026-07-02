'use strict';

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { uploads } = require('../config/cloudinary');
const {
  getGallery,
  uploadImages,
  updateGallery,
  deleteGalleryItem,
} = require('../controllers/galleryController');

// Public routes
router.get('/', getGallery);

// Admin-only routes (JWT required)
router.post('/', verifyToken, uploads.gallery.array('images', 20), uploadImages);
router.put('/:id', verifyToken, updateGallery);
router.delete('/:id', verifyToken, deleteGalleryItem);

module.exports = router;
