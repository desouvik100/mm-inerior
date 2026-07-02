'use strict';

const express = require('express');
const router = express.Router();
const { verifyToken, flexAuth } = require('../middleware/auth');
const { uploads } = require('../config/cloudinary');
const {
  getAllServices,
  getAllServicesAdmin,
  getServiceBySlug,
  getServiceMedia,
  createService,
  updateService,
  toggleActive,
  deleteService,
} = require('../controllers/servicesController');

// Public routes
router.get('/', getAllServices);

// Admin-only: returns all services regardless of isActive (must be before /:slug)
router.get('/admin', verifyToken, getAllServicesAdmin);

router.get('/:slug', getServiceBySlug);

// Protected with flexAuth (JWT or API key) — for n8n media fetching
router.get('/:slug/media', flexAuth, getServiceMedia);

// Admin-only routes (JWT required)
router.post(
  '/',
  verifyToken,
  uploads.services.fields([
    { name: 'heroBanner', maxCount: 1 },
    { name: 'images', maxCount: 20 },
  ]),
  createService
);

router.put(
  '/:id',
  verifyToken,
  uploads.services.fields([
    { name: 'heroBanner', maxCount: 1 },
    { name: 'images', maxCount: 20 },
  ]),
  updateService
);

router.patch('/:id/toggle', verifyToken, toggleActive);
router.delete('/:id', verifyToken, deleteService);

module.exports = router;
