const { body, validationResult } = require("express-validator");

const createRoleValidation = [
  body("name")
    .notEmpty()
    .withMessage("Role name is required")
    .isLength({ min: 2 })
    .withMessage("Role name must be at least 2 characters"),

  body("permission_ids")
    .optional()
    .isArray()
    .withMessage("Permissions must be an array"),

  body("permission_ids.*")
    .optional()
    .isInt()
    .withMessage("Each permission must be a valid ID")
];

const updateRoleValidation = [
  body("name")
    .notEmpty()
    .withMessage("Role name is required")
    .isLength({ min: 2 })
    .withMessage("Role name must be at least 2 characters"),

  body("permission_ids")
    .optional()
    .isArray()
    .withMessage("Permissions must be an array"),

  body("permission_ids.*")
    .optional()
    .isInt()
    .withMessage("Each permission must be a valid ID")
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
  createRoleValidation,
  updateRoleValidation,
  validate
};
