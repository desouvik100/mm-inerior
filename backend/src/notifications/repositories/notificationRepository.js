'use strict';

const Notification = require('../models/Notification.js');

/**
 * Create a new notification.
 * @param {Object} data
 * @returns {Promise<Notification>}
 */
async function create(data) {
  return Notification.create(data);
}

/**
 * Find all unread notifications, sorted newest first.
 * @returns {Promise<{ data: Notification[], unreadCount: number }>}
 */
async function findUnread() {
  const data = await Notification.find({ isRead: false }).sort({ createdAt: -1 });
  return { data, unreadCount: data.length };
}

/**
 * Mark a single notification as read by id.
 * Returns { updated: 0 } if the document was not found (no 404 thrown).
 * @param {string|ObjectId} id
 * @returns {Promise<{ updated: number }>}
 */
async function markRead(id) {
  const result = await Notification.updateOne({ _id: id }, { $set: { isRead: true } });
  return { updated: result.modifiedCount };
}

/**
 * Mark all unread notifications as read.
 * @returns {Promise<{ updated: number }>}
 */
async function markAllRead() {
  const result = await Notification.updateMany({ isRead: false }, { $set: { isRead: true } });
  return { updated: result.modifiedCount };
}

module.exports = { create, findUnread, markRead, markAllRead };
