const router = require("express").Router();
const controller = require("../controllers/contact.controller");
const { requireAuth } = require("../middleware/auth.middleware");

router.post("/", controller.createMessage);
router.post("/review", requireAuth, controller.createReview);

module.exports = router;
