const router = require("express").Router();
const controller = require("../controllers/cart.controller");
const { requireAuth } = require("../middleware/auth.middleware");

router.use(requireAuth);
router.get("/", controller.getCart);
router.post("/", controller.addItem);
router.post("/bulk", controller.addBulk);
router.patch("/", controller.updateItem);
router.delete("/", controller.deleteItem);

module.exports = router;