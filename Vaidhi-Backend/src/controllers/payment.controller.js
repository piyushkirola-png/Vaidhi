const { query, queryOne } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { orderRow } = require("../utils/serializers");
const {
  attachGatewayOrder,
  markOrderPaid,
} = require("../services/order.service");
const razorpayService = require("../services/razorpay.service");
const cashfreeService = require("../services/cashfree.service");

async function ownedOrder(orderId, user) {
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (
    !order ||
    (user.role !== "admin" && Number(order.user_id) !== Number(user.id))
  ) {
    throw new ApiError("Order not found", 404);
  }
  return order;
}

const verifyRazorpay = [
  validate(schemas.paymentVerify),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const order = await ownedOrder(input.orderId, req.user);
    if (
      order.gateway_order_id &&
      order.gateway_order_id !== input.razorpay_order_id
    ) {
      throw new ApiError("Payment order does not match this order", 400);
    }
    const valid = razorpayService.verifyPaymentSignature(
      input.razorpay_order_id,
      input.razorpay_payment_id,
      input.razorpay_signature,
    );
    if (!valid)
      throw new ApiError("Payment signature verification failed", 400);
    const payment = await razorpayService.fetchPayment(
      input.razorpay_payment_id,
    );
    if (payment.order_id && payment.order_id !== input.razorpay_order_id) {
      throw new ApiError("Payment does not belong to this order", 400);
    }
    if (!["captured", "authorized"].includes(payment.status)) {
      throw new ApiError(
        `Payment is ${payment.status}. It has not been completed.`,
        400,
      );
    }
    const result = await markOrderPaid({
      orderId: order.id,
      gateway: "razorpay",
      gatewayOrderId: input.razorpay_order_id,
      gatewayPaymentId: input.razorpay_payment_id,
      signature: input.razorpay_signature,
      method: payment.method,
      rawResponse: payment,
    });
    return success(res, {
      verified: true,
      order: result.order,
      alreadyPaid: result.alreadyPaid,
    });
  }),
];

const verifyCashfree = [
  validate(schemas.cashfreeVerify),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const order = await ownedOrder(input.orderId, req.user);
    const gatewayOrderId = input.gatewayOrderId || order.gateway_order_id;
    if (!gatewayOrderId)
      throw new ApiError("No Cashfree order is linked to this order", 400);
    const gatewayOrder = await cashfreeService.getOrder(gatewayOrderId);
    if (gatewayOrder.order_status !== "PAID") {
      return success(res, {
        verified: false,
        status: gatewayOrder.order_status,
        message:
          gatewayOrder.order_status === "ACTIVE"
            ? "Payment is still pending. Complete it in the Cashfree window or retry."
            : `Cashfree reports this payment as ${gatewayOrder.order_status}.`,
      });
    }
    const paymentRows = await cashfreeService.getPayments(gatewayOrderId);
    const successful = paymentRows.find(
      (payment) => payment.payment_status === "SUCCESS",
    );
    const result = await markOrderPaid({
      orderId: order.id,
      gateway: "cashfree",
      gatewayOrderId,
      gatewayPaymentId: successful?.cf_payment_id
        ? String(successful.cf_payment_id)
        : undefined,
      method: "cashfree",
      rawResponse: { order: gatewayOrder, payments: paymentRows },
    });
    return success(res, {
      verified: true,
      order: result.order,
      alreadyPaid: result.alreadyPaid,
    });
  }),
];

const retryPayment = [
  validate(schemas.retryPayment),
  asyncHandler(async (req, res) => {
    const order = await ownedOrder(req.validated.orderId, req.user);
    if (order.payment_status === "paid") {
      return success(res, { type: "already_paid", orderId: order.id });
    }
    if (order.payment_method === "cod") {
      throw new ApiError(
        "Cash on Delivery orders do not need an online payment",
        400,
      );
    }
    const payment = await attachGatewayOrder(orderRow(order));
    return success(res, payment);
  }),
];

const razorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers["x-razorpay-signature"] || "";
  const rawBody = req.rawBody || JSON.stringify(req.body);
  if (!razorpayService.verifyWebhookSignature(rawBody, signature)) {
    return res.status(400).json({ success: false, error: "Invalid signature" });
  }
  const payload = req.body;
  const eventId = req.headers["x-razorpay-event-id"] || null;
  const eventType = payload.event;
  const inserted = await query(
    `INSERT IGNORE INTO payment_webhooks (gateway, event_id, event_type, payload, signature, processed)
     VALUES ('razorpay', ?, ?, ?, ?, 0)`,
    [eventId, eventType || null, JSON.stringify(payload), signature],
  );
  if (eventId && inserted.affectedRows === 0) {
    return res.json({ success: true, duplicate: true });
  }

  const paymentEntity = payload.payload?.payment?.entity;
  const orderEntity = payload.payload?.order?.entity;
  const gatewayOrderId = paymentEntity?.order_id || orderEntity?.id;
  const gatewayPaymentId = paymentEntity?.id;
  if (gatewayOrderId) {
    const order = await queryOne(
      "SELECT * FROM orders WHERE gateway_order_id = ? LIMIT 1",
      [gatewayOrderId],
    );
    if (order) {
      if (["payment.captured", "order.paid"].includes(eventType)) {
        await markOrderPaid({
          orderId: order.id,
          gateway: "razorpay",
          gatewayOrderId,
          gatewayPaymentId,
          method: paymentEntity?.method,
          rawResponse: payload,
        });
      } else if (eventType === "payment.failed") {
        await query(
          "UPDATE payments SET status = 'failed', raw_response = ? WHERE order_id = ? AND gateway_order_id = ?",
          [JSON.stringify(payload), order.id, gatewayOrderId],
        );
        if (order.payment_status !== "paid") {
          await query(
            "UPDATE orders SET payment_status = 'failed' WHERE id = ?",
            [order.id],
          );
        }
      } else if (eventType === "refund.processed") {
        await query(
          "UPDATE orders SET payment_status = 'refunded', order_status = 'refunded' WHERE id = ?",
          [order.id],
        );
      }
    }
  }
  if (inserted.insertId) {
    await query("UPDATE payment_webhooks SET processed = 1 WHERE id = ?", [
      inserted.insertId,
    ]);
  }
  return res.json({ success: true });
});

const cashfreeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers["x-webhook-signature"] || "";
  const timestamp = req.headers["x-webhook-timestamp"] || "";
  const rawBody = req.rawBody || JSON.stringify(req.body);
  if (!cashfreeService.verifyWebhookSignature(rawBody, signature, timestamp)) {
    return res.status(400).json({ success: false, error: "Invalid signature" });
  }
  const payload = req.body;
  const eventId = req.headers["x-webhook-id"] || null;
  const eventType = payload.type || null;
  const inserted = await query(
    `INSERT IGNORE INTO payment_webhooks (gateway, event_id, event_type, payload, signature, processed)
     VALUES ('cashfree', ?, ?, ?, ?, 0)`,
    [eventId, eventType, JSON.stringify(payload), signature],
  );
  if (eventId && inserted.affectedRows === 0) {
    return res.json({ success: true, duplicate: true });
  }
  const gatewayOrderId = payload.data?.order?.order_id;
  if (gatewayOrderId) {
    const order = await queryOne(
      "SELECT * FROM orders WHERE gateway_order_id = ? LIMIT 1",
      [gatewayOrderId],
    );
    if (order) {
      const paymentStatus = payload.data?.payment?.payment_status;
      if (paymentStatus === "SUCCESS") {
        await markOrderPaid({
          orderId: order.id,
          gateway: "cashfree",
          gatewayOrderId,
          gatewayPaymentId: payload.data?.payment?.cf_payment_id
            ? String(payload.data.payment.cf_payment_id)
            : undefined,
          method: payload.data?.payment?.payment_group || "cashfree",
          rawResponse: payload,
        });
      } else if (
        paymentStatus === "FAILED" &&
        order.payment_status !== "paid"
      ) {
        await query(
          "UPDATE orders SET payment_status = 'failed' WHERE id = ?",
          [order.id],
        );
      }
    }
  }
  if (inserted.insertId) {
    await query("UPDATE payment_webhooks SET processed = 1 WHERE id = ?", [
      inserted.insertId,
    ]);
  }
  return res.json({ success: true });
});

module.exports = {
  verifyRazorpay,
  verifyCashfree,
  retryPayment,
  razorpayWebhook,
  cashfreeWebhook,
};
