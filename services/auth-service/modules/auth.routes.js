const express = require("express");
const router = express.Router();

const controller = require("./auth.controller");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const loginLimiter = require("../middleware/rateLimiter");
const {
  validateCreateUser,
  validateLoginUser,
  validateRefreshToken
} = require("./auth.validation");

router.post(
  "/register",
  validateRequest(validateCreateUser),
  controller.register
);

router.post(
  "/login",
  loginLimiter,
  validateRequest(validateLoginUser),
  controller.login
);
router.post(
  "/refresh",
  validateRequest(validateRefreshToken),
  controller.refresh
);

router.post(
  "/logout",
  validateRequest(validateRefreshToken),
  controller.logout
);

router.post(
  "/logout-all",
  authenticate,
  controller.logoutAll
);

router.get("/me", authenticate, controller.me);

router.get(
  "/admin",
  authenticate,
  authorize(["admin"]),
  controller.admin
);

module.exports = router;