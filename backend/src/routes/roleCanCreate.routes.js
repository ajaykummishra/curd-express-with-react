const router = require("express").Router();

const auth = require("../middleware/auth");
const roleCanCreateController = require("../controllers/roleCanCreate.controller");

router.get("/", auth, roleCanCreateController.list);
router.post("/", auth, roleCanCreateController.create);
router.delete("/:id", auth, roleCanCreateController.delete);

module.exports = router;
