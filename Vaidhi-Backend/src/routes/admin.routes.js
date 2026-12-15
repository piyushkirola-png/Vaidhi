const router = require("express").Router();
const controller = require("../controllers/admin.controller");
const productController = require("../controllers/product.controller");
const couponController = require("../controllers/coupon.controller");
const contactController = require("../controllers/contact.controller");
const customerController = require("../controllers/customer.controller");
const bulkController = require("../controllers/bulk.controller");
const orderService = require("../services/order.service");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireAdmin } = require("../middleware/admin.middleware");
const { publicUser } = require("../utils/serializers");
const { success, asyncHandler } = require("../utils/response");

router.use(requireAuth, requireAdmin);
router.get("/stats", controller.dashboard);
router.get("/products", productController.listAdminProducts);
router.get("/orders", controller.listOrders);
router.get("/orders/:id", controller.getOrder);
router.patch("/orders/:id", controller.updateOrder);
router.get("/payments", controller.listPayments);
router.get("/customers", customerController.listCustomers);
router.get("/customers/:id", customerController.getCustomer);
router.patch("/customers/:id", customerController.updateCustomer);
router.get("/coupons", couponController.listCoupons);
router.post("/coupons", couponController.createCoupon);
router.get("/bulk-enquiries", bulkController.listEnquiries);
router.patch("/bulk-enquiries", bulkController.updateEnquiry);
router.patch("/coupons/:id", couponController.updateCoupon);
router.delete("/coupons/:id", couponController.deleteCoupon);
router.get("/messages", contactController.listMessages);
router.patch("/messages", contactController.updateMessage);
router.get("/settings", controller.getSettings);
router.put("/settings", controller.updateSettings);
router.get("/profile", (req, res) =>
  success(res, { user: publicUser(req.user) }),
);
router.post(
  "/orders/:id/resend-invoice",
  asyncHandler(async (req, res) => {
    const result = await orderService.resendInvoice(Number(req.params.id));
    return success(res, result);
  }),
);

module.exports = router;
