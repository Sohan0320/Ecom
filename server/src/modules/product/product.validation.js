const Joi = require("joi");

const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),

  description: Joi.string().trim().min(10).max(2000).required(),

  price: Joi.number().positive().required(),

  category: Joi.string().trim().required(),

  stock: Joi.number().integer().min(0).required()
});

const validateCreateProduct = (data) => {
  return createProductSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true
  });
};

module.exports = {
  validateCreateProduct
};