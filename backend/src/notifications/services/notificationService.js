'use strict';

const notificationRepository = require('../repositories/notificationRepository.js');

/**
 * Create a notification for a new lead.
 * @param {Object} lead
 * @returns {Promise<Notification>}
 */
async function createForLead(lead) {
  const data = {
    leadId: lead._id,
    customerName: lead.customerName,
    interestedService: lead.interestedService,
    priority: lead.priority,
    status: lead.status,
    type: 'new_lead',
  };
  return notificationRepository.create(data);
}

/**
 * Create a notification for a confirmed site visit.
 * @param {Object} siteVisit
 * @param {Object} lead
 * @returns {Promise<Notification>}
 */
async function createForSiteVisit(siteVisit, lead) {
  const data = {
    leadId: lead._id,
    customerName: lead.customerName,
    interestedService: lead.interestedService || '',
    priority: lead.priority || 'Medium',
    status: lead.status || 'New',
    type: 'site_visit_confirmed',
  };
  return notificationRepository.create(data);
}

/**
 * Get all unread notifications.
 * @returns {Promise<{ data: Notification[], unreadCount: number }>}
 */
async function getUnread() {
  return notificationRepository.findUnread();
}

/**
 * Mark a single notification as read.
 * @param {string|ObjectId} id
 * @returns {Promise<{ updated: number }>}
 */
async function markRead(id) {
  return notificationRepository.markRead(id);
}

/**
 * Mark all unread notifications as read.
 * @returns {Promise<{ updated: number }>}
 */
async function markAllRead() {
  return notificationRepository.markAllRead();
}

module.exports = { createForLead, createForSiteVisit, getUnread, markRead, markAllRead };
