const router = require("express").Router();

const auth = require("../middleware/auth");
const permission =
  require("../middleware/permission");

const userController =
  require("../controllers/user.controller");

const {
  createUserValidation,
  updateUserValidation,
  checkEmailValidation,
  validate
} = require("../validations/user.validation");

router.get(
  "/check-email",
  auth,
  permission("user.create"),
  checkEmailValidation,
  validate,
  userController.checkEmail
);

router.get(
  "/",
  auth,
  permission("user.view"),
  userController.list
);

router.get(
  "/:id",
  auth,
  permission("user.view"),
  userController.getById
);

router.post(
  "/",
  auth,
  permission("user.create"),
  createUserValidation,
  validate,
  userController.create
);

router.put(
  "/:id",
  auth,
  permission("user.update"),
  updateUserValidation,
  validate,
  userController.update
);

router.delete(
  "/:id",
  auth,
  permission("user.delete"),
  userController.delete
);

module.exports = router;