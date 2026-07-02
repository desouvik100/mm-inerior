'use strict';

const express = require('express');
const router = express.Router();
const { flexAuth } = require('../middleware/auth');
const {
  createLead,
  getLeads,
  updateLeadStatus,
  deleteLead,
  getWebhookLeads,
} = require('../controllers/leadsController');

// NOTE: /webhook must be defined before /:id to prevent Express
// from treating "webhook" as a dynamic :id parameter.

// flexAuth — n8n automation webhook endpoint
router.get('/webhook', flexAuth, getWebhookLeads);

// Public — anyone can submit a lead (quotation / contact form)
router.post('/', createLead);

// flexAuth — admin dashboard or API key access
router.get('/', flexAuth, getLeads);
router.patch('/:id', flexAuth, updateLeadStatus);
router.delete('/:id', flexAuth, deleteLead);

module.exports = router;
