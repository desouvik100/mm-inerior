'use strict';

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { getSettings, updateSettings } = require('../controllers/settingsController');

// Public — anyone can read the site settings (hero, about, contact, footer)
router.get('/', getSettings);

// Protected — only authenticated admins can update settings
router.put('/', verifyToken, updateSettings);

module.exports = router;
