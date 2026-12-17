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

// Products
router.get("/products", productController.listAdminProducts);
router.post("/products", productController.createProduct);
router.patch("/products/:id", productController.updateProduct);
router.put("/products/:id", productController.updateProduct);
router.delete("/products/:id", productController.deleteProduct);

router.get("/orders", controller.listOrders);
router.get("/orders/:id", controller.getOrder);

// FShip shipment admin routes
router.post(
  "/orders/:id/shipment",
  require("../controllers/shipping.controller").adminCreateShipment,
);
router.post(
  "/orders/:id/shipment/pickup",
  require("../controllers/shipping.controller").adminRegisterPickup,
);
router.post(
  "/orders/:id/shipment/cancel",
  require("../controllers/shipping.controller").adminCancelShipment,
);
router.get(
  "/orders/:id/shipment/label",
  require("../controllers/shipping.controller").adminLabel,
);
router.get(
  "/orders/:id/shipment/label-by-pickup",
  require("../controllers/shipping.controller").adminLabelByPickup,
);
router.post(
  "/orders/:id/shipment/reattempt",
  require("../controllers/shipping.controller").adminReattempt,
);
router.post(
  "/orders/:id/shipment/reverse",
  require("../controllers/shipping.controller").adminReverse,
);
router.post(
  "/orders/:id/tracking/refresh",
  require("../controllers/shipping.controller").adminRefreshTracking,
);
router.get(
  "/couriers",
  require("../controllers/shipping.controller").adminCouriers,
);
router.post(
  "/warehouse",
  require("../controllers/shipping.controller").adminWarehouse,
);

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
