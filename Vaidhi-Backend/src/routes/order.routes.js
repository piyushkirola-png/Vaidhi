const router = require("express").Router();
const controller = require("../controllers/order.controller");
const { requireAuth } = require("../middleware/auth.middleware");

router.use(requireAuth);
router.get("/", controller.listOrders);
router.post("/", controller.createOrder);
router.get("/:id", controller.getOrder);

module.exports = router;
