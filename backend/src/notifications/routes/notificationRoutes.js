'use strict';

const express = require('express');
const { verifyToken } = require('../../middleware/auth.js');
const notificationController = require('../controllers/notificationController.js');

const router = express.Router();

// Protect all notification routes with JWT auth
router.use(verifyToken);

// GET /notifications — list notifications
router.get('/', notificationController.getNotifications);

// PATCH /notifications/read-all — mark all as read (must come before /:id/read)
router.patch('/read-all', notificationController.markAllRead);

// PATCH /notifications/:id/read — mark a single notification as read
router.patch('/:id/read', notificationController.markRead);

module.exports = router;
