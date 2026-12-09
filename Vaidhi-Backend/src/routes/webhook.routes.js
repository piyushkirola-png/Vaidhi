const router = require("express").Router();
const controller = require("../controllers/payment.controller");

router.post("/razorpay", controller.razorpayWebhook);
router.post("/cashfree", controller.cashfreeWebhook);

module.exports = router;
