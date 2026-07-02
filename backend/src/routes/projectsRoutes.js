'use strict';

const express = require('express');
const router  = express.Router();
const { verifyToken }  = require('../middleware/auth');
const { uploads }      = require('../config/cloudinary');
const {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectsController');

// Multer middleware: accepts a single "thumbnail" + up to 10 "images"
const uploadFields = uploads.projects.fields([
  { name: 'thumbnail', maxCount: 1  },
  { name: 'images',    maxCount: 10 },
]);

// ---------------------------------------------------------------------------
// Public routes
// ---------------------------------------------------------------------------
router.get('/',    getAllProjects);
router.get('/:id', getProjectById);

// ---------------------------------------------------------------------------
// Protected routes (JWT required)
// ---------------------------------------------------------------------------
router.post(  '/',    verifyToken, uploadFields, createProject);
router.put(   '/:id', verifyToken, uploadFields, updateProject);
router.delete('/:id', verifyToken,               deleteProject);

module.exports = router;
