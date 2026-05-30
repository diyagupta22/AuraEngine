const Joi = require("joi");

const CATEGORIES = ["Electronics", "Apparel", "Furniture", "Sports", "Books"];

const inventorySchema = Joi.object({
  productName: Joi.string().trim().required().messages({
    "any.required": "Product name is required",
    "string.empty": "Product name is required",
  }),
  sku: Joi.string().trim().required().messages({
    "any.required": "SKU is required",
    "string.empty": "SKU is required",
  }),
  category: Joi.string()
    .valid(...CATEGORIES)
    .required()
    .messages({
      "any.required": "Category is required",
      "any.only": "Category must be one of: Electronics, Apparel, Furniture, Sports, Books",
    }),
  price: Joi.number().required().messages({
    "any.required": "Price is required",
    "number.base": "Price must be a number",
  }),
  cost: Joi.number().required().messages({
    "any.required": "Cost is required",
    "number.base": "Cost must be a number",
  }),
  stockQuantity: Joi.number().integer().min(0).required().messages({
    "any.required": "Stock quantity is required",
    "number.base": "Stock quantity must be a number",
    "number.min": "Stock quantity cannot be negative",
  }),
  reorderLevel: Joi.number().required().messages({
    "any.required": "Reorder level is required",
    "number.base": "Reorder level must be a number",
  }),
})
  .custom((value, helpers) => {
    if (value.price < value.cost) {
      return helpers.error("custom.priceCost");
    }
    return value;
  })
  .messages({
    "custom.priceCost": "Price cannot be lower than cost",
  });

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  next();
};

module.exports = {
  validate,
  inventorySchema,
};
