'use strict';

const Lead = require('../models/Lead');

/**
 * POST /api/v1/leads
 * Public — create a new lead (quotation or contact form submission).
 * Required fields: name, phone, type
 * Status defaults to "new" via the schema.
 */
const createLead = async (req, res, next) => {
  try {
    const { name, phone, type } = req.body;

    // Validate required fields
    if (!name || !phone || !type) {
      return res.status(422).json({
        message: 'Validation failed',
        errors: {
          ...((!name)  && { name:  'Name is required' }),
          ...((!phone) && { phone: 'Phone is required' }),
          ...((!type)  && { type:  'Type is required' }),
        },
      });
    }

    const lead = await Lead.create(req.body);
    res.status(201).json(lead);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/leads
 * flexAuth — paginated list with optional filters.
 * Query params:
 *   page   (default 1)
 *   limit  (default 20)
 *   status (optional; one of: new | in-progress | completed | cancelled)
 *   search (optional; MongoDB $text search on name / phone / email)
 */
const getLeads = async (req, res, next) => {
  try {
    const page   = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit  = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip   = (page - 1) * limit;

    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Lead.countDocuments(filter),
    ]);

    res.json({
      data: leads,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/leads/:id
 * flexAuth — update only the status field of an existing lead.
 */
const updateLeadStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(422).json({
        message: 'Validation failed',
        errors: { status: 'Status is required' },
      });
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.json(lead);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/leads/:id
 * flexAuth — permanently remove a lead document.
 */
const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.json({ message: 'Lead deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/leads/webhook
 * flexAuth (JWT or x-api-key) — return the last 10 leads for n8n automation.
 */
const getWebhookLeads = async (req, res, next) => {
  try {
    const leads = await Lead.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json(leads);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createLead,
  getLeads,
  updateLeadStatus,
  deleteLead,
  getWebhookLeads,
};
