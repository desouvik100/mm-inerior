'use strict';

const SiteVisit = require('../models/SiteVisit.js');

/**
 * Find an active (non-Cancelled) site visit by phone number.
 * @param {string} phone
 * @returns {Promise<SiteVisit|null>}
 */
async function findActiveByPhone(phone) {
  return SiteVisit.findOne({ phone, status: { $ne: 'Cancelled' } });
}

/**
 * Upsert a site visit by phone (among non-Cancelled records).
 * If an active visit exists it is updated; otherwise a new one is created.
 * @param {{ phone: string, leadId: string, requestedDate: Date|null, notes: string }} params
 * @returns {Promise<SiteVisit>}
 */
async function upsertByPhone({ phone, leadId, requestedDate, notes }) {
  return SiteVisit.findOneAndUpdate(
    { phone, status: { $ne: 'Cancelled' } },
    { $set: { leadId, requestedDate, notes } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
}

/**
 * Find all site visits with optional filtering and pagination.
 * @param {{ page?: number, limit?: number, status?: string, assignedTo?: string, dateFrom?: Date|string, dateTo?: Date|string }} [options]
 * @returns {Promise<{ data: SiteVisit[], pagination: { total: number, page: number, limit: number, pages: number } }>}
 */
async function findAll({ page = 1, limit = 20, status, assignedTo, dateFrom, dateTo } = {}) {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (assignedTo) {
    filter.assignedTo = assignedTo;
  }

  if (dateFrom || dateTo) {
    filter.requestedDate = {};
    if (dateFrom) {
      filter.requestedDate.$gte = new Date(dateFrom);
    }
    if (dateTo) {
      filter.requestedDate.$lte = new Date(dateTo);
    }
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    SiteVisit.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    SiteVisit.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Find a site visit by its MongoDB ObjectId.
 * @param {string} id
 * @returns {Promise<SiteVisit|null>}
 */
async function findById(id) {
  return SiteVisit.findById(id);
}

/**
 * Update a site visit by its MongoDB ObjectId.
 * @param {string} id
 * @param {object} fields - Fields to update
 * @returns {Promise<SiteVisit|null>}
 */
async function updateById(id, fields) {
  return SiteVisit.findByIdAndUpdate(id, fields, { returnDocument: 'after', runValidators: true });
}

/**
 * Delete a site visit by its MongoDB ObjectId.
 * @param {string} id
 * @returns {Promise<{ deleted: true }|null>}
 */
async function deleteById(id) {
  const doc = await SiteVisit.findByIdAndDelete(id);
  if (!doc) return null;
  return { deleted: true };
}

module.exports = {
  findActiveByPhone,
  upsertByPhone,
  findAll,
  findById,
  updateById,
  deleteById,
};
