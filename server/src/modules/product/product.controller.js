
const { ObjectId } = require("mongodb");

const productService = require("./product.service");

const {
  validateCreateProduct,
  validateUpdateProduct
} = require("./product.validation");

// CREATE PRODUCT
const createProduct = async (req, res, next) => {
  try {
    const { error, value } = validateCreateProduct(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((item) => item.message)
      });
    }

    const product = await productService.createProduct(value);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL PRODUCTS
const getAllProducts = async (req, res, next) => {
  try {
    const page = req.query.page === undefined
      ? 1
      : Number(req.query.page);

    const limit = req.query.limit === undefined
      ? 10
      : Number(req.query.limit);

    const category = req.query.category;
    const search = req.query.search?.trim();

    const minPrice = req.query.minPrice === undefined
      ? undefined
      : Number(req.query.minPrice);

    const maxPrice = req.query.maxPrice === undefined
      ? undefined
      : Number(req.query.maxPrice);

    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order || "desc";

    const allowedSortFields = ["price", "createdAt"];
    const allowedOrders = ["asc", "desc"];

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters"
      });
    }

    if (
      (req.query.minPrice !== undefined &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (req.query.maxPrice !== undefined &&
        (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      (minPrice !== undefined &&
        maxPrice !== undefined &&
        minPrice > maxPrice)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price range"
      });
    }

    if (
      !allowedSortFields.includes(sortBy) ||
      !allowedOrders.includes(order)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting parameters"
      });
    }

    if (
      (req.query.search !== undefined && !search) ||
      (search && search.length > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Search must contain 1 to 100 characters"
      });
    }

    const result = await productService.getAllProducts({
      page,
      limit,
      category,
      minPrice,
      maxPrice,
      search,
      sortBy: req.query.sortBy,
      sortOrder: order === "asc" ? 1 : -1
    });

    return res.status(200).json({
      success: true,
      count: result.products.length,
      ...result
    });
  } catch (error) {
    next(error);
  }
};

// GET PRODUCT BY ID
const getProductById = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format"
      });
    }

    const product = await productService.getProductById(id);

    return res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format"
      });
    }

    const { error, value } = validateUpdateProduct(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((item) => item.message)
      });
    }

    const product = await productService.updateProduct(id, value);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product
    });
  } catch (error) {
    next(error);
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format"
      });
    }

    await productService.deleteProduct(id);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// PRODUCT ANALYTICS
const getProductAnalytics = async (req, res, next) => {
  try {
    const analytics = await productService.getProductAnalytics();

    return res.status(200).json({
      success: true,
      analytics
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductAnalytics
};
