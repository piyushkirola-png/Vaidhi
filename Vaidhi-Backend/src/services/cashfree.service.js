const crypto = require("node:crypto");
const {
  cashfreeConfig,
  isCashfreeConfigured,
} = require("../config/payment.config");

async function cashfreeFetch(pathname, options = {}) {
  const { clientId, clientSecret, baseUrl } = cashfreeConfig();
  if (!clientId || !clientSecret) {
    throw new Error(
      "Cashfree is not configured. Add CASHFREE_CLIENT_ID and CASHFREE_CLIENT_SECRET to backend/.env",
    );
  }
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2023-08-01",
      "x-client-id": clientId,
      "x-client-secret": clientSecret,
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || "Cashfree request failed");
  }
  return data;
}

async function createOrder({ orderId, amount, customer, returnUrl }) {
  return cashfreeFetch("/orders", {
    method: "POST",
    body: JSON.stringify({
      order_id: orderId,
      order_amount: Number(amount),
      order_currency: "INR",
      customer_details: {
        customer_id: String(customer.id),
        customer_name: customer.name,
        customer_email: customer.email,
        customer_phone: customer.phone,
      },
      order_meta: { return_url: returnUrl },
    }),
  });
}

async function getOrder(orderId) {
  return cashfreeFetch(`/orders/${encodeURIComponent(orderId)}`);
}

async function getPayments(orderId) {
  return cashfreeFetch(`/orders/${encodeURIComponent(orderId)}/payments`);
}

function verifyWebhookSignature(rawBody, signature, timestamp) {
  const { webhookSecret, clientSecret } = cashfreeConfig();
  const secret = webhookSecret || clientSecret;
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}${rawBody}`)
    .digest("base64");
  const left = Buffer.from(expected);
  const right = Buffer.from(String(signature || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

module.exports = {
  isCashfreeConfigured,
  createOrder,
  getOrder,
  getPayments,
  verifyWebhookSignature,
};
