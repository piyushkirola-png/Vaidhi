const router = require("express").Router();
const controller = require("../controllers/category.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireAdmin } = require("../middleware/admin.middleware");

router.get("/", controller.listCategories);
router.post("/", requireAuth, requireAdmin, controller.createCategory);
router.put("/:id", requireAuth, requireAdmin, controller.updateCategory);
router.delete("/:id", requireAuth, requireAdmin, controller.deleteCategory);

module.exports = router;
