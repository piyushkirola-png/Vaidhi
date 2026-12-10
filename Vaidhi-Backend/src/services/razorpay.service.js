const crypto = require("node:crypto");
const { getRazorpay, razorpayConfig } = require("../config/payment.config");

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

async function createOrder({ amount, receipt, notes = {} }) {
  const razorpay = getRazorpay();
  return razorpay.orders.create({
    amount: Math.round(Number(amount) * 100),
    currency: "INR",
    receipt,
    notes,
  });
}

async function fetchPayment(paymentId) {
  return getRazorpay().payments.fetch(paymentId);
}

function verifyPaymentSignature(orderId, paymentId, signature) {
  const { keySecret } = razorpayConfig();
  if (!keySecret) return false;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqual(expected, signature);
}

function verifyWebhookSignature(rawBody, signature) {
  const { webhookSecret } = razorpayConfig();
  if (!webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return safeEqual(expected, signature);
}

module.exports = {
  createOrder,
  fetchPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
};
