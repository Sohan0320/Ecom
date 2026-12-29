
const express = require("express");
const {
  validateForgotPassword,
  validateResetPassword
} = require("./passwordReset.validation");
const router = express.Router();

const {
  forgotPasswordController,
  resetPasswordController
} = require("./passwordReset.controller");

const validateRequest = require("../../middleware/validateRequest");

const { rateLimit } = require("express-rate-limit");

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    success: false,
    message: "Too many password reset attempts. Try again later."
  }
});

router.post(
  "/forgot-password",
  passwordResetLimiter,
  validateRequest(validateForgotPassword),
  forgotPasswordController
);

router.post(
  "/reset-password",
  passwordResetLimiter,
  validateRequest(validateResetPassword),
  resetPasswordController
);

module.exports = router;
