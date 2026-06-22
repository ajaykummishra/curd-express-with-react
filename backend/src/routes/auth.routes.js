const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const authController = require("../controllers/auth.controller");

const {
  loginValidation,
  registerValidation,
  profileValidation,
  changePasswordValidation,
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

router.get("/profile", auth, authController.getProfile);

router.put(
  "/profile",
  auth,
  profileValidation,
  validate,
  authController.updateProfile
);

router.put(
  "/change-password",
  auth,
  changePasswordValidation,
  validate,
  authController.changePassword
);

module.exports = router;
