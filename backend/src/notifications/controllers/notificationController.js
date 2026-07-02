'use strict';

const notificationService = require('../services/notificationService.js');

/**
 * GET /notifications
 * Returns all unread notifications with count.
 */
async function getNotifications(req, res, next) {
  try {
    const { data, unreadCount } = await notificationService.getUnread();
    res.status(200).json({ data, unreadCount });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /notifications/:id/read
 * Marks a single notification as read.
 */
async function markRead(req, res, next) {
  try {
    const { updated } = await notificationService.markRead(req.params.id);
    res.status(200).json({ updated });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /notifications/read-all
 * Marks all unread notifications as read.
 */
async function markAllRead(req, res, next) {
  try {
    const { updated } = await notificationService.markAllRead();
    res.status(200).json({ updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { getNotifications, markRead, markAllRead };
