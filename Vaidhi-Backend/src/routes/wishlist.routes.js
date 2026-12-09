const router = require("express").Router();
const controller = require("../controllers/wishlist.controller");
const { requireAuth } = require("../middleware/auth.middleware");

router.use(requireAuth);
router.get("/", controller.getWishlist);
router.post("/", controller.addWishlistItem);
router.delete("/", controller.removeWishlistItem);

module.exports = router;
