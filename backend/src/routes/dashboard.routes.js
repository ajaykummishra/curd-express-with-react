const router = require("express").Router();

const auth = require("../middleware/auth");
const permission = require("../middleware/permission");
const dashboardController = require("../controllers/dashboard.controller");

router.get(
  "/stats",
  auth,
  permission("user.view"),
  dashboardController.stats
);

module.exports = router;
