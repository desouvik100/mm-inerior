'use strict';

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { getDashboardData } = require('../controllers/dashboardController');

// All dashboard routes are protected — JWT required
router.get('/', verifyToken, getDashboardData);

module.exports = router;
