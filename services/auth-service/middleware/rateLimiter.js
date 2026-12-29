const { rateLimit } = require("express-rate-limit");
const loginLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  limit: 5, // Maximum 5 requests
  message: {
    success: false,
    message: "Too many login attempts. Please try again later."
  },
  standardHeaders: "draft-8",
  legacyHeaders: false
});

module.exports = loginLimiter;