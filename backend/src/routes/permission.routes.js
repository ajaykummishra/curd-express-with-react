const router = require("express").Router();

const auth = require("../middleware/auth");
const permission = require("../middleware/permission");
const permissionController = require("../controllers/permission.controller");
const {
  createPermissionValidation,
  validate
} = require("../validations/permission.validation");

router.get(
  "/all",
  auth,
  permission("permission.view"),
  permissionController.listAll
);

router.get(
  "/",
  auth,
  permission("permission.view"),
  permissionController.list
);

router.post(
  "/",
  auth,
  permission("permission.create"),
  createPermissionValidation,
  validate,
  permissionController.create
);

router.delete(
  "/:id",
  auth,
  permission("permission.delete"),
  permissionController.delete
);

module.exports = router;
