const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.isJoi) {
    statusCode = 400;
    message = "Validation failed";
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "Email already registered";
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;