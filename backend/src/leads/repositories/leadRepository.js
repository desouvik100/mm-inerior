'use strict';

const WhatsAppLead = require('../models/WhatsAppLead.js');

/**
 * Find a lead by phone number.
 * @param {string} phone
 * @returns {Promise<object|null>}
 */
async function findByPhone(phone) {
  return WhatsAppLead.findOne({ phone }).lean();
}

/**
 * Upsert a lead by phone. Creates if not exists, updates if exists.
 * @param {{ phone: string, customerName: string, interestedService: string, source: string, latestMessage?: string, budget?: string }} params
 * @returns {Promise<object>}
 */
async function upsertByPhone({ phone, customerName, interestedService, source, latestMessage, budget }) {
  const setFields = {
    customerName,
    interestedService,
    source,
    latestInteractionTime: new Date(),
    lastInteractionTimestamp: new Date(),
  };

  if (latestMessage !== undefined) {
    setFields.latestMessage = latestMessage;
  }

  if (budget !== undefined) {
    setFields.budget = budget;
  }

  return WhatsAppLead.findOneAndUpdate(
    { phone },
    {
      $set: setFields,
      $setOnInsert: { phone },
      $inc: { totalConversationCount: 1 },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
}

/**
 * Find all leads with optional filtering, sorting, and pagination.
 * @param {{ page?: number, limit?: number, status?: string, priority?: string, source?: string, interestedService?: string, search?: string, sortBy?: string }} options
 * @returns {Promise<{ data: object[], pagination: { total: number, page: number, limit: number, pages: number } }>}
 */
async function findAll({
  page = 1,
  limit = 20,
  status,
  priority,
  source,
  interestedService,
  search,
  sortBy,
} = {}) {
  const filter = {};

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (source) filter.source = source;
  if (interestedService) filter.interestedService = interestedService;
  if (search) filter.$text = { $search: search };

  const allowedSortFields = ['createdAt', 'priority', 'status', 'latestInteractionTime'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sort = { [sortField]: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    WhatsAppLead.find(filter).sort(sort).skip(skip).limit(Number(limit)).lean(),
    WhatsAppLead.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Find a lead by its MongoDB ObjectId.
 * @param {string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  return WhatsAppLead.findById(id).lean();
}

/**
 * Update a lead by its MongoDB ObjectId.
 * @param {string} id
 * @param {object} fields
 * @returns {Promise<object|null>}
 */
async function updateById(id, fields) {
  return WhatsAppLead.findByIdAndUpdate(id, fields, { returnDocument: 'after', runValidators: true });
}

/**
 * Delete a lead by its MongoDB ObjectId.
 * @param {string} id
 * @returns {Promise<{ deleted: true }|null>}
 */
async function deleteById(id) {
  const doc = await WhatsAppLead.findByIdAndDelete(id);
  if (!doc) return null;
  return { deleted: true };
}

module.exports = {
  findByPhone,
  upsertByPhone,
  findAll,
  findById,
  updateById,
  deleteById,
};
