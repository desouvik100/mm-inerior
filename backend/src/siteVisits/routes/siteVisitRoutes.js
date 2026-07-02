'use strict';

const { Router } = require('express');
const { verifyToken } = require('../../middleware/auth.js');
const siteVisitController = require('../controllers/siteVisitController.js');

const router = Router();

// All site-visit endpoints require a valid JWT
router.use(verifyToken);

router.get('/',      siteVisitController.getSiteVisits);
router.get('/:id',   siteVisitController.getSiteVisitById);
router.patch('/:id', siteVisitController.updateSiteVisit);
router.delete('/:id', siteVisitController.deleteSiteVisit);

module.exports = router;
