'use strict';

const { Router } = require('express');
const { verifyToken } = require('../../middleware/auth.js');
const leadsController = require('../controllers/leadsController.js');

const router = Router();

// Public
router.post('/', leadsController.createLead);

// Protected
router.get('/', verifyToken, leadsController.getLeads);

// GET /analytics must be registered BEFORE GET /:id (Req 8.1, 10.4)
router.get('/analytics', verifyToken, leadsController.getAnalytics);

router.get('/:id',              verifyToken, leadsController.getLeadById);
router.patch('/:id',            verifyToken, leadsController.updateLead);
router.patch('/:id/handover',   verifyToken, leadsController.handover);
router.patch('/:id/resume',     verifyToken, leadsController.resumeAutomation);
router.delete('/:id',           verifyToken, leadsController.deleteLead);

module.exports = router;
