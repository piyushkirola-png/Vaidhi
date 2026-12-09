const router = require("express").Router();
const controller = require("../controllers/payment.controller");
const { requireAuth } = require("../middleware/auth.middleware");

router.post("/razorpay/verify", requireAuth, controller.verifyRazorpay);
router.post("/cashfree/verify", requireAuth, controller.verifyCashfree);
router.post("/retry", requireAuth, controller.retryPayment);

module.exports = router;
