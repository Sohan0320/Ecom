const { getDB } = require("../../config/database");

const getProductCollection = () => {
  return getDB().collection("products");
};
const { ObjectId } = require("mongodb");
const getProductById = async (productId) => {
  const collection = getProductCollection();

  const product = await collection.findOne({
    _id: new ObjectId(productId)
  });

  return product;
};
const createProduct = async (productData) => {
  const collection = getProductCollection();

  const result = await collection.insertOne(productData);

  return result;
};

const getAllProducts = async () => {
  const collection = getProductCollection();

  const products = await collection.find({}).toArray();

  return products;
};
const updateProduct = async (productId, productData) => {
  const collection = getProductCollection();

  const result = await collection.updateOne(
    { _id: new ObjectId(productId) },
    { $set: productData }
  );

  return result;
};
module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct
};