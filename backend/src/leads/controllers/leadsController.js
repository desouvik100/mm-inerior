'use strict';

const leadService = require('../services/leadService.js');
const WhatsAppLead = require('../models/WhatsAppLead.js');
const conversationStateManager = require('../../whatsapp/services/conversationStateManager.js');

/**
 * POST /api/leads
 * Public — create or upsert a lead from a webhook or direct submission.
 * Required fields: customerName, phone
 */
const createLead = async (req, res, next) => {
  try {
    const { customerName, phone } = req.body;

    if (!customerName || !phone) {
      return res.status(422).json({
        message: 'Validation failed',
        errors: {
          ...(!customerName && { customerName: 'customerName is required' }),
          ...(!phone        && { phone:        'phone is required' }),
        },
      });
    }

    const { lead, isNew } = await leadService.upsertFromWebhook({
      phone,
      interestedService: req.body.interestedService || '',
      source:            req.body.source            || 'WhatsApp',
    });

    return res.status(isNew ? 201 : 200).json({ data: lead });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/leads
 * Protected — paginated list with optional filters/search/sort.
 * Query params: page, limit, status, priority, source, interestedService, search, sortBy
 */
const getLeads = async (req, res, next) => {
  try {
    const { page, limit, status, priority, source, interestedService, search, sortBy } = req.query;

    const { data, pagination } = await leadService.findAll({
      page,
      limit,
      status,
      priority,
      source,
      interestedService,
      search,
      sortBy,
    });

    return res.status(200).json({ data, pagination });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/leads/:id
 * Protected — return a single lead by id.
 */
const getLeadById = async (req, res, next) => {
  try {
    const lead = await leadService.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ data: lead });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/leads/:id
 * Protected — update arbitrary fields on a lead (status, assignedTo, etc.).
 */
const updateLead = async (req, res, next) => {
  try {
    const lead = await leadService.updateLead(req.params.id, req.body);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ data: lead });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/leads/:id
 * Protected — permanently remove a lead.
 */
const deleteLead = async (req, res, next) => {
  try {
    const result = await leadService.deleteLead(req.params.id);

    if (!result) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    return res.status(200).json({ message: 'Lead deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/leads/:id/handover
 * Protected — put a lead under manual (human) control, pausing automation.
 */
const handover = async (req, res, next) => {
  try {
    const lead = await leadService.setHumanControlled(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    return res.status(200).json({ message: 'Lead set to Human Controlled', data: lead });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/leads/:id/resume
 * Protected — resume automation for a lead previously under human control.
 * Also clears conversation state so the next message starts fresh.
 */
const resumeAutomation = async (req, res, next) => {
  try {
    const lead = await leadService.resumeAutomation(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    // Clear conversation state so the bot treats next message as a fresh start
    try {
      const phone = lead.phone;
      if (phone) {
        await conversationStateManager.clearState(phone);
      }
    } catch (stateErr) {
      console.error('[resumeAutomation] state clear error (non-fatal):', stateErr.message);
    }

    return res.status(200).json({ data: lead });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/leads/analytics
 * Protected — aggregated lead statistics.
 */
const getAnalytics = async (req, res, next) => {
  try {
    const data = await leadService.getAnalytics();
    return res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  handover,
  resumeAutomation,
  getAnalytics,
};
