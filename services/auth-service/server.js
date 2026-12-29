
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const {connectDB} = require("./config/database");
const app = express();
const router = require("./modules/auth.routes");
const passwordResetRoutes = require("./modules/password-reset/passwordReset.routes");
const errorHandler = require("./middleware/errorHandler");
app.use(express.json());

app.use(cors());
app.use(helmet());
app.use(morgan("combined"));
app.use("/api/auth", router);
app.use("/api/auth", passwordResetRoutes);
app.use(errorHandler);
// Start server
const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    service: "auth-service"
  });
});
    app.listen(PORT, () => {

  console.log(`Auth Service running on port ${PORT}`);
});
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();