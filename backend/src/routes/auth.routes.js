const express = require("express");
const router = express.Router();

const authController =
  require("../controllers/auth.controller");

const {
  loginValidation,
  registerValidation,
  validate
} = require("../validations/auth.validation");

router.post(
  "/register",
  registerValidation,
  validate,
  authController.register
);

router.post(
  "/login",
  loginValidation,
  validate,
  authController.login
);

module.exports = router;
