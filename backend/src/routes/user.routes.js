const router = require("express").Router();

const auth = require("../middleware/auth");
const permission =
  require("../middleware/permission");

const userController =
  require("../controllers/user.controller");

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
  userController.create
);

router.put(
  "/:id",
  auth,
  permission("user.update"),
  userController.update
);

router.delete(
  "/:id",
  auth,
  permission("user.delete"),
  userController.delete
);

module.exports = router;