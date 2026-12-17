const router = require("express").Router();
const controller = require("../controllers/shipping.controller");
const { requireAuth } = require("../middleware/auth.middleware");

// Customer rate quote (auth required — uses their cart).
router.post("/rate", requireAuth, controller.rate);

module.exports = router;