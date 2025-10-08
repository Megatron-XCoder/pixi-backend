// middlewares/rateLimiter.js
const rateLimit = require('express-rate-limit');

const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

const authLimiter = createRateLimiter(
  2 * 60 * 1000, // 15 minutes
  50, // 5 requests per window
  'Too many authentication attempts, please try again later.'
);

const generalLimiter = createRateLimiter(
  2 * 60 * 1000, // 15 minutes
  100, // 100 requests per window
  'Too many requests, please try again later.'
);

module.exports = { authLimiter, generalLimiter };