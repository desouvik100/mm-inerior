'use strict';

const leadRepository = require('../repositories/leadRepository.js');
const WhatsAppLead = require('../models/WhatsAppLead.js');

/**
 * Upsert a lead from an incoming webhook event.
 * Derives a customer name from the last 4 digits of the phone number.
 *
 * @param {{ phone: string, interestedService: string, source: string }} params
 * @returns {Promise<{ lead: object, isNew: boolean }>}
 */
async function upsertFromWebhook({ phone, interestedService, source }) {
  const customerName = 'WA_' + phone.slice(-4);

  const lead = await leadRepository.upsertByPhone({
    phone,
    customerName,
    interestedService,
    source,
  });

  const isNew = lead.createdAt.getTime() === lead.updatedAt.getTime();

  return { lead, isNew };
}

/**
 * Return all leads with optional filtering/pagination.
 *
 * @param {object} query
 * @returns {Promise<{ data: object[], pagination: object }>}
 */
async function findAll(query) {
  return leadRepository.findAll(query);
}

/**
 * Return a single lead by its id.
 *
 * @param {string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  return leadRepository.findById(id);
}

/**
 * Update arbitrary fields on a lead.
 *
 * @param {string} id
 * @param {object} fields
 * @returns {Promise<object|null>}
 */
async function updateLead(id, fields) {
  return leadRepository.updateById(id, fields);
}

/**
 * Permanently delete a lead.
 *
 * @param {string} id
 * @returns {Promise<{ deleted: true }|null>}
 */
async function deleteLead(id) {
  return leadRepository.deleteById(id);
}

/**
 * Put a lead under manual (human) control, pausing automation.
 *
 * @param {string} id
 * @returns {Promise<object|null>}
 */
async function setHumanControlled(id) {
  return leadRepository.updateById(id, { automationStatus: 'Human Controlled' });
}

/**
 * Resume automation for a lead that was previously under human control.
 *
 * @param {string} id
 * @returns {Promise<object|null>}
 */
async function resumeAutomation(id) {
  return leadRepository.updateById(id, { automationStatus: 'Automation Active' });
}

/**
 * Aggregate analytics data across all WhatsApp leads.
 * Covers requirements 8.1–8.5.
 *
 * @returns {Promise<object>}
 */
async function getAnalytics() {
  const now = new Date();

  // Start of today UTC
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  // Start of current week (Monday)
  const dayOfWeek = now.getUTCDay(); // 0 = Sunday
  const diffToMonday = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setUTCDate(startOfToday.getUTCDate() + diffToMonday);

  // Start of current month
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [
    newLeadsToday,
    newLeadsThisWeek,
    newLeadsThisMonth,
    totalLeads,
    wonLeads,
    lostLeads,
    leadsByServiceRaw,
    leadsBySourceRaw,
    leadsWithInteraction,
  ] = await Promise.all([
    WhatsAppLead.countDocuments({ createdAt: { $gte: startOfToday } }),
    WhatsAppLead.countDocuments({ createdAt: { $gte: startOfWeek } }),
    WhatsAppLead.countDocuments({ createdAt: { $gte: startOfMonth } }),
    WhatsAppLead.countDocuments({}),
    WhatsAppLead.countDocuments({ status: 'Won' }),
    WhatsAppLead.countDocuments({ status: 'Lost' }),
    WhatsAppLead.aggregate([
      { $group: { _id: '$interestedService', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    WhatsAppLead.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    WhatsAppLead.find({ latestInteractionTime: { $ne: null } })
      .select('createdAt latestInteractionTime')
      .lean(),
  ]);

  const conversionRate = totalLeads > 0
    ? parseFloat(((wonLeads / totalLeads) * 100).toFixed(2))
    : 0;

  let averageResponseTime = null;
  if (leadsWithInteraction.length > 0) {
    const totalMinutes = leadsWithInteraction.reduce((sum, lead) => {
      const diffMs = new Date(lead.latestInteractionTime) - new Date(lead.createdAt);
      return sum + diffMs / 60000;
    }, 0);
    averageResponseTime = parseFloat((totalMinutes / leadsWithInteraction.length).toFixed(2));
  }

  const leadsByService = leadsByServiceRaw.map(({ _id, count }) => ({ service: _id || '', count }));
  const leadsBySource  = leadsBySourceRaw.map(({ _id, count }) => ({ source:  _id || '', count }));
  const topRequestedServices = leadsByService.slice(0, 5);

  return {
    newLeadsToday,
    newLeadsThisWeek,
    newLeadsThisMonth,
    totalLeads,
    wonLeads,
    lostLeads,
    conversionRate,
    leadsByService,
    leadsBySource,
    averageResponseTime,
    topRequestedServices,
  };
}

module.exports = {
  upsertFromWebhook,
  findAll,
  findById,
  updateLead,
  deleteLead,
  setHumanControlled,
  resumeAutomation,
  getAnalytics,
};
