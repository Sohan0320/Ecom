const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const productRoutes = require("./modules/product/product.routes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use((err, req, res, next) => {
  console.error("Error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.status
      ? err.message
      : "Internal server error"
  });
});
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SmartCart AI backend is running!"
  });
});

app.use("/api/products", productRoutes);

module.exports = app;