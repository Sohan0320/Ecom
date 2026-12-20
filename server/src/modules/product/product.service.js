const productRepository = require("./product.repository");

const createProduct = async (productData) => {
  const product = {
    name: productData.name.trim(),
    description: productData.description.trim(),
    price: Number(productData.price),
    category: productData.category.trim(),
    stock: Number(productData.stock),
    createdAt: new Date(),
    updatedAt: new Date()
  };

  return await productRepository.createProduct(product);
};
const updateProduct = async (productId, productData) => {
  const updatedProduct = {
    ...productData,
    updatedAt: new Date()
  };

  const result = await productRepository.updateProduct(
    productId,
    updatedProduct
  );

  if (result.matchedCount === 0) {
    const error = new Error("Product not found");
    error.status = 404;
    throw error;
  }

  return {
    success: true,
    message: "Product updated successfully"
  };
};

const getProductById = async (productId) => {
  return await productRepository.getProductById(productId);
};
const getAllProducts = async () => {
  return await productRepository.getAllProducts();
};
module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct
};