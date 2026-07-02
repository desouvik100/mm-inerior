const rateLimit = require('express-rate-limit');

const webhookRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,             // max 30 requests per window
  message: { message: 'Too many requests, please try again later.' },
});

module.exports = webhookRateLimiter;
