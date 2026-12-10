const { query, queryOne } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { orderRow } = require("../utils/serializers");
const {
  createOrderFromCart,
  attachGatewayOrder,
  getOrderWithItems,
} = require("../services/order.service");

const listOrders = asyncHandler(async (req, res) => {
  const rows = await query(
    `SELECT o.*, COUNT(oi.id) AS item_count
     FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = ?
     GROUP BY o.id ORDER BY o.created_at DESC`,
    [req.user.id],
  );
  return success(res, {
    orders: rows.map((row) => ({
      ...orderRow(row),
      itemCount: Number(row.item_count),
    })),
  });
});

const createOrder = [
  validate(schemas.checkout),
  asyncHandler(async (req, res) => {
    const { order, duplicate } = await createOrderFromCart(
      req.user,
      req.validated,
    );
    if (req.validated.paymentMethod === "cod") {
      return success(res, { order, payment: { type: "cod" }, duplicate }, 201);
    }
    try {
      const payment = await attachGatewayOrder(order);
      return success(res, { order, payment, duplicate }, 201);
    } catch (error) {
      return success(
        res,
        {
          order,
          payment: null,
          gatewayError: error.message || "Payment gateway could not be reached",
          duplicate,
        },
        201,
      );
    }
  }),
];

const getOrder = asyncHandler(async (req, res) => {
  const data = await getOrderWithItems(req.params.id, req.user);
  if (!data) throw new ApiError("Order not found", 404);
  return success(res, data);
});

module.exports = { listOrders, createOrder, getOrder };
