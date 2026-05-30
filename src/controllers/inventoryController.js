const Product = require("../models/Product");

const ALLOWED_SORT_FIELDS = ["price", "stockQuantity"];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildFilter = (search, category) => {
  const filter = {};

  const term = search?.trim();
  if (term) {
    const regex = new RegExp(escapeRegex(term), "i");
    filter.$or = [{ productName: regex }, { sku: regex }];
  }

  const cat = category?.trim();
  if (cat) {
    filter.category = cat;
  }

  return filter;
};

const buildSort = (sort) => {
  const value = sort?.trim();
  if (!value) return {};

  const direction = value.startsWith("-") ? -1 : 1;
  const field = value.replace(/^-/, "");

  if (!ALLOWED_SORT_FIELDS.includes(field)) return {};

  return { [field]: direction };
};

const getInventory = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 50);
  const skip = (page - 1) * limit;

  const filter = buildFilter(req.query.search, req.query.category);
  const sort = buildSort(req.query.sort);

  const [products, totalRecords] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / limit) || 0;

  res.json({
    success: true,
    totalRecords,
    totalPages,
    currentPage: page,
    hasNextPage: page < totalPages,
    count: products.length,
    data: products,
  });
};

const createProduct = async (req, res) => {
  try {
    const product = await Product.create({
      ...req.body,
      lastUpdated: new Date(),
    });

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "SKU already exists",
      });
    }
    throw error;
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: new Date() },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "SKU already exists",
      });
    }
    throw error;
  }
};

module.exports = { getInventory, createProduct, updateProduct };
