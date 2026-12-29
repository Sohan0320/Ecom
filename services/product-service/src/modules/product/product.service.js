
const productRepository = require("./product.repository");

const createProduct = async (productData) => {
  return productRepository.createProduct(productData);
};

const getAllProducts = async (filters) => {
  return productRepository.getAllProducts(filters);
};

const getProductById = async (productId) => {
  const product = await productRepository.getProductById(productId);

  if (!product) {
    const error = new Error("Product not found");
    error.status = 404;
    throw error;
  }

  return product;
};

const updateProduct = async (productId, productData) => {
  const result = await productRepository.updateProduct(
    productId,
    productData
  );

  if (!result || !result.value) {
    const error = new Error("Product not found");
    error.status = 404;
    throw error;
  }

  return result.value;
};

const deleteProduct = async (productId) => {
  const result = await productRepository.deleteProduct(productId);

  if (result.deletedCount === 0) {
    const error = new Error("Product not found");
    error.status = 404;
    throw error;
  }

  return true;
};

const getProductAnalytics = async () => {
  return productRepository.getProductAnalytics();
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductAnalytics
};
