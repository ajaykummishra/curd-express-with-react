const { body, query, validationResult } = require("express-validator");
const { User } = require("../models");

const createUserValidation = [
  body("name")
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters"),

  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail()
    .custom(async (value) => {
      const existingUser = await User.findOne({
        where: { email: value }
      });

      if (existingUser) {
        throw new Error("Email already exists");
      }

      return true;
    }),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),

  body("confirm_password")
    .notEmpty()
    .withMessage("Confirm password is required")
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }

      return true;
    }),

  body("role_ids")
    .isArray({ min: 1 })
    .withMessage("At least one role is required"),

  body("role_ids.*")
    .isInt()
    .withMessage("Each role must be a valid ID"),

  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive"),

  body("confirmed")
    .optional()
    .isBoolean()
    .withMessage("Confirmed must be true or false"),

  body("send_credentials")
    .optional()
    .isBoolean()
    .withMessage("Send credentials must be true or false")
];

const updateUserValidation = [
  body("name")
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters"),

  body("role_ids")
    .isArray({ min: 1 })
    .withMessage("At least one role is required"),

  body("role_ids.*")
    .isInt()
    .withMessage("Each role must be a valid ID"),

  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive"),

  body("confirmed")
    .optional()
    .isBoolean()
    .withMessage("Confirmed must be true or false")
];

const checkEmailValidation = [
  query("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail()
];

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      errors: errors.array()
    });
  }

  next();
};

module.exports = {
  createUserValidation,
  updateUserValidation,
  checkEmailValidation,
  validate
};
