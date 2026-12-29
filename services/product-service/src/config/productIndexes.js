
const { getDB } = require("./database");

const createProductIndexes = async () => {
  const collection = getDB().collection("products");

  await collection.createIndexes([
    {
      key: { name: "text", description: "text", category: "text" },
      name: "product_text_search"
    },
    {
      key: { category: 1, price: 1 },
      name: "category_price_index"
    },
    {
      key: { createdAt: -1 },
      name: "product_created_at_index"
    },
    {
      key: { price: 1 },
      name: "product_price_index"
    },
    {
      key: { category: 1, createdAt: -1 },
      name: "category_created_at_index"
    }
  ]);

  console.log("Product indexes created successfully");
};

module.exports = { createProductIndexes };
