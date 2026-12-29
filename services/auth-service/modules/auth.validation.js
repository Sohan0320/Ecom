const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().email().lowercase().required(),
  password: Joi.string().min(8).max(120).required()
}).unknown(false);

const loginSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),
  password: Joi.string().required()
}).unknown(false);

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required()
}).unknown(false);

const validateCreateUser = (data) =>
  registerSchema.validate(data, { abortEarly: false });

const validateLoginUser = (data) =>
  loginSchema.validate(data, { abortEarly: false });

const validateRefreshToken = (data) =>
  refreshSchema.validate(data, { abortEarly: false });

module.exports = {
  validateCreateUser,
  validateLoginUser,
  validateRefreshToken
};