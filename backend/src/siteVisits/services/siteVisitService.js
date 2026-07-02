'use strict';

const siteVisitRepository = require('../repositories/siteVisitRepository.js');
const notificationService = require('../../notifications/services/notificationService.js');
const leadService = require('../../leads/services/leadService.js');

const BOOKING_KEYWORDS = ['tomorrow', 'book', 'site visit', 'schedule'];

/**
 * Returns true if the message contains a booking-intent keyword
 * or an ISO-parseable date substring.
 * @param {string} message
 * @returns {boolean}
 */
function isBookingIntent(message) {
  const lower = (message || '').toLowerCase();
  if (BOOKING_KEYWORDS.some((kw) => lower.includes(kw))) return true;
  // Check each word for a valid date
  return lower.split(/\s+/).some((word) => {
    if (word.length < 4) return false;
    const d = new Date(word);
    return !isNaN(d.getTime());
  });
}

/**
 * Create or update a SiteVisit for the given phone number.
 */
async function upsertSiteVisit({ phone, leadId, requestedDate, notes }) {
  return siteVisitRepository.upsertByPhone({ phone, leadId, requestedDate, notes });
}

async function findAll(query) {
  return siteVisitRepository.findAll(query);
}

async function findById(id) {
  return siteVisitRepository.findById(id);
}

/**
 * Update a site visit. If status is set to 'Confirmed', fire a notification.
 */
async function updateSiteVisit(id, fields) {
  const siteVisit = await siteVisitRepository.updateById(id, fields);
  if (!siteVisit) return null;

  if (fields.status === 'Confirmed') {
    try {
      const lead = await leadService.findById(siteVisit.leadId.toString());
      if (lead) {
        await notificationService.createForSiteVisit(siteVisit, lead);
      }
    } catch (err) {
      console.error('[siteVisitService] notification on confirm failed:', err.message);
    }
  }

  return siteVisit;
}

async function deleteSiteVisit(id) {
  return siteVisitRepository.deleteById(id);
}

module.exports = {
  BOOKING_KEYWORDS,
  isBookingIntent,
  upsertSiteVisit,
  findAll,
  findById,
  updateSiteVisit,
  deleteSiteVisit,
};
