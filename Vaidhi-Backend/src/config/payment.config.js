const Razorpay = require("razorpay");

function razorpayConfig() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
    merchantVpa: process.env.RAZORPAY_MERCHANT_VPA || "",
    merchantName:
      process.env.RAZORPAY_MERCHANT_NAME || "VAIDHI ENTERPRISES Makhana Co.",
    environment: process.env.RAZORPAY_ENV || "test",
  };
}

function cashfreeConfig() {
  const environment = process.env.CASHFREE_ENV || "sandbox";
  return {
    clientId: process.env.CASHFREE_CLIENT_ID || "",
    clientSecret: process.env.CASHFREE_CLIENT_SECRET || "",
    webhookSecret: process.env.CASHFREE_WEBHOOK_SECRET || "",
    environment,
    baseUrl:
      environment === "production"
        ? "https://api.cashfree.com/pg"
        : "https://sandbox.cashfree.com/pg",
  };
}

function isRazorpayConfigured() {
  const config = razorpayConfig();
  return Boolean(config.keyId && config.keySecret);
}

function isCashfreeConfigured() {
  const config = cashfreeConfig();
  return Boolean(config.clientId && config.clientSecret);
}

let razorpayInstance;
function getRazorpay() {
  const config = razorpayConfig();
  if (!config.keyId || !config.keySecret) {
    throw new Error("Razorpay is not configured on the server");
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: config.keyId,
      key_secret: config.keySecret,
    });
  }
  return razorpayInstance;
}

module.exports = {
  razorpayConfig,
  cashfreeConfig,
  isRazorpayConfigured,
  isCashfreeConfigured,
  getRazorpay,
};
