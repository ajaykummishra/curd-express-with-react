const router = require("express").Router();

const auth = require("../middleware/auth");
const permission = require("../middleware/permission");
const roleController = require("../controllers/role.controller");
const {
  createRoleValidation,
  updateRoleValidation,
  validate
} = require("../validations/role.validation");

router.get(
  "/options",
  auth,
  permission("user.view"),
  roleController.options
);

router.get(
  "/",
  auth,
  permission("role.view"),
  roleController.list
);

router.get(
  "/:id",
  auth,
  permission("role.view"),
  roleController.getById
);

router.post(
  "/",
  auth,
  permission("role.create"),
  createRoleValidation,
  validate,
  roleController.create
);

router.put(
  "/:id",
  auth,
  permission("role.update"),
  updateRoleValidation,
  validate,
  roleController.update
);

router.delete(
  "/:id",
  auth,
  permission("role.delete"),
  roleController.delete
);

module.exports = router;
