
const Joi = require("joi");

const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required()
}).unknown(false);

const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .length(64)
    .hex()
    .required(),

  newPassword: Joi.string()
    .min(8)
    .max(120)
    .required()
}).unknown(false);

// Validation functions
const validateForgotPassword = (data) =>
  forgotPasswordSchema.validate(data, {
    abortEarly: false
  });

const validateResetPassword = (data) =>
  resetPasswordSchema.validate(data, {
    abortEarly: false
  });

module.exports = {
  validateForgotPassword,
  validateResetPassword
};
