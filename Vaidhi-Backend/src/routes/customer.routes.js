const router = require("express").Router();
const controller = require("../controllers/customer.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireAdmin } = require("../middleware/admin.middleware");

router.get("/addresses", requireAuth, controller.listAddresses);
router.post("/addresses", requireAuth, controller.createAddress);
router.delete("/addresses", requireAuth, controller.deleteAddress);
router.get("/admin/all", requireAuth, requireAdmin, controller.listCustomers);
router.get("/admin/:id", requireAuth, requireAdmin, controller.getCustomer);
router.patch(
  "/admin/:id",
  requireAuth,
  requireAdmin,
  controller.updateCustomer,
);

module.exports = router;
