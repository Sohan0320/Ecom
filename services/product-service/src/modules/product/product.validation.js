
const Joi = require("joi");

const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),

  description: Joi.string().trim().min(10).max(2000).required(),

  price: Joi.number().positive().required(),

  category: Joi.string().trim().min(2).max(100).required(),

  stock: Joi.number().integer().min(0).required(),

  images: Joi.array()
    .items(Joi.string().uri())
    .max(10)
    .default([])
});

const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120),

  description: Joi.string().trim().min(10).max(2000),

  price: Joi.number().positive(),

  category: Joi.string().trim().min(2).max(100),

  stock: Joi.number().integer().min(0),

  images: Joi.array()
    .items(Joi.string().uri())
    .max(10)
}).min(1);

const validateCreateProduct = (data) => {
  return createProductSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true
  });
};

const validateUpdateProduct = (data) => {
  return updateProductSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true
  });
};

module.exports = {
  validateCreateProduct,
  validateUpdateProduct
};
