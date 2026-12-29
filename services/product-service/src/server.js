require("dotenv").config();
const { createProductIndexes } = require("./config/productIndexes");
const app = require("./app");
const { connectDB } = require("./config/database");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await createProductIndexes();
    app.listen(PORT, () => {
      console.log(`SmartCart AI server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
