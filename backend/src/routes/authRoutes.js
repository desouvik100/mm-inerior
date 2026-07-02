'use strict';

const { Router } = require('express');
const { verifyToken } = require('../middleware/auth');
const {
  login,
  getMe,
  updateMe,
  changePassword,
} = require('../controllers/authController');

const router = Router();

// POST /api/v1/auth/login  — public
router.post('/login', login);

// GET  /api/v1/auth/me     — protected
router.get('/me', verifyToken, getMe);

// PUT  /api/v1/auth/me     — protected
router.put('/me', verifyToken, updateMe);

// PUT  /api/v1/auth/change-password — protected
router.put('/change-password', verifyToken, changePassword);

module.exports = router;
