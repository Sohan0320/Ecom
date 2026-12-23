
const { ObjectId } = require("mongodb");
const { getDB } = require("../../config/database");

const getProductCollection = () => {
  return getDB().collection("products");
};

// CREATE PRODUCT
const createProduct = async (productData) => {
  const collection = getProductCollection();

  const now = new Date();

  const product = {
    ...productData,
    createdAt: now,
    updatedAt: now
  };

  const result = await collection.insertOne(product);

  return {
    ...product,
    _id: result.insertedId
  };
};

// GET ALL PRODUCTS
const getAllProducts = async ({
  page,
  limit,
  category,
  minPrice,
  maxPrice,
  search,
  sortBy,
  sortOrder
}) => {
  const collection = getProductCollection();

  const skip = (page - 1) * limit;

  const query = {};

  if (category) {
    query.category = category;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};

    if (minPrice !== undefined) {
      query.price.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      query.price.$lte = maxPrice;
    }
  }

  if (search) {
    query.$text = {
      $search: search
    };
  }

  const sort = search && !sortBy
    ? { score: { $meta: "textScore" } }
    : { [sortBy || "createdAt"]: sortOrder || -1 };

  let productsQuery = collection.find(query);

  if (search && !sortBy) {
    productsQuery = productsQuery.project({
      score: { $meta: "textScore" }
    });
  }

  const [products, totalProducts] = await Promise.all([
    productsQuery
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(query)
  ]);

  return {
    products,
    pagination: {
      totalProducts,
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      limit
    }
  };
};

// GET PRODUCT BY ID
const getProductById = async (productId) => {
  const collection = getProductCollection();

  return collection.findOne({
    _id: new ObjectId(productId)
  });
};

// UPDATE PRODUCT
const updateProduct = async (productId, productData) => {
  const collection = getProductCollection();

  const result = await collection.findOneAndUpdate(
    {
      _id: new ObjectId(productId)
    },
    {
      $set: {
        ...productData,
        updatedAt: new Date()
      }
    },
    {
      returnDocument: "after"
    }
  );

  return result;
};

// DELETE PRODUCT
const deleteProduct = async (productId) => {
  const collection = getProductCollection();

  return collection.deleteOne({
    _id: new ObjectId(productId)
  });
};

// ADVANCED AGGREGATION
const getProductAnalytics = async () => {
  const collection = getProductCollection();

  const [categoryStats, priceStats] = await Promise.all([
    collection.aggregate([
      {
        $group: {
          _id: "$category",
          totalProducts: { $sum: 1 },
          averagePrice: { $avg: "$price" },
          totalStock: { $sum: "$stock" }
        }
      },
      {
        $sort: {
          totalProducts: -1
        }
      }
    ]).toArray(),

    collection.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          averagePrice: { $avg: "$price" },
          minimumPrice: { $min: "$price" },
          maximumPrice: { $max: "$price" },
          totalStock: { $sum: "$stock" }
        }
      },
      {
        $project: {
          _id: 0,
          totalProducts: 1,
          averagePrice: { $round: ["$averagePrice", 2] },
          minimumPrice: 1,
          maximumPrice: 1,
          totalStock: 1
        }
      }
    ]).toArray()
  ]);

  return {
    categoryStats,
    priceStats: priceStats[0] || {
      totalProducts: 0,
      totalStock: 0
    }
  };
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductAnalytics
};
