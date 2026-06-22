const { body, validationResult } = require("express-validator");

const createPermissionValidation = [
  body("name")
    .notEmpty()
    .withMessage("Permission name is required")
    .matches(/^[a-z]+\.[a-z]+$/)
    .withMessage("Use format like resource.action (e.g. user.view)")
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
  createPermissionValidation,
  validate
};
