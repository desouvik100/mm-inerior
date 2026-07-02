'use strict';

const jwt = require('jsonwebtoken');

/**
 * verifyToken — requires a valid JWT in the Authorization header.
 * Expects:  Authorization: Bearer <token>
 * On success: attaches decoded payload to req.admin and calls next().
 * On failure: responds 401.
 */
const verifyToken = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  try {
    req.admin = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Token expired or invalid' });
  }
};

/**
 * flexAuth — accepts either:
 *   • a valid JWT (via Authorization: Bearer <token>), or
 *   • a static API key (via x-api-key header matching WEBHOOK_API_KEY).
 *
 * Used on endpoints that must be reachable by both the admin dashboard
 * and external automation tools such as n8n webhooks.
 */
const flexAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (apiKey && apiKey === process.env.WEBHOOK_API_KEY) return next();
  return verifyToken(req, res, next);
};

module.exports = { verifyToken, flexAuth };
