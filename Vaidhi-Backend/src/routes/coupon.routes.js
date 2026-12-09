const router = require("express").Router();
const controller = require("../controllers/coupon.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireAdmin } = require("../middleware/admin.middleware");

router.post("/validate", requireAuth, controller.validateCoupon);
router.get("/admin/all", requireAuth, requireAdmin, controller.listCoupons);
router.post("/admin/all", requireAuth, requireAdmin, controller.createCoupon);
router.patch("/admin/:id", requireAuth, requireAdmin, controller.updateCoupon);
router.delete("/admin/:id", requireAuth, requireAdmin, controller.deleteCoupon);

module.exports = router;
