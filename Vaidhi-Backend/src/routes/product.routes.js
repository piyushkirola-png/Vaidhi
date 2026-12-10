const router = require("express").Router();
const controller = require("../controllers/product.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireAdmin } = require("../middleware/admin.middleware");
const { upload } = require("../middleware/upload.middleware");

router.get("/", controller.listProducts);
router.get("/:id", controller.getProduct);
router.post("/", requireAuth, requireAdmin, controller.createProduct);
router.put("/:id", requireAuth, requireAdmin, controller.updateProduct);
router.delete("/:id", requireAuth, requireAdmin, controller.deleteProduct);
router.post(
  "/upload/image",
  requireAuth,
  requireAdmin,
  upload.single("image"),
  controller.uploadImage,
);

module.exports = router;
