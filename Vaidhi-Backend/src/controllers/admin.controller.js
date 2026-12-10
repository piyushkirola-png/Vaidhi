const { query, queryOne, transaction } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { orderRow, orderItemRow, paymentRow } = require("../utils/serializers");
const { getOrderWithItems } = require("../services/order.service");

const dashboard = asyncHandler(async (_req, res) => {
  const [orderStats] = await query(
    `SELECT COUNT(*) AS total_orders,
      COALESCE(SUM(CASE WHEN payment_status = 'paid'
        OR (payment_method = 'cod' AND order_status NOT IN ('cancelled','refunded'))
        THEN total_amount ELSE 0 END), 0) AS total_revenue,
      SUM(CASE WHEN order_status IN ('pending','confirmed','processing') THEN 1 ELSE 0 END) AS pending_orders,
      SUM(CASE WHEN order_status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders
     FROM orders`,
  );
  const productStats = await queryOne(
    "SELECT COUNT(*) AS total_products FROM products",
  );
  const customerStats = await queryOne(
    "SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'",
  );
  const recentRows = await query(
    "SELECT * FROM orders ORDER BY created_at DESC LIMIT 8",
  );
  const dailyRows = await query(
    `SELECT DATE(created_at) AS day,
      COALESCE(SUM(CASE WHEN payment_status = 'paid'
        OR (payment_method = 'cod' AND order_status NOT IN ('cancelled','refunded'))
        THEN total_amount ELSE 0 END), 0) AS revenue,
      COUNT(*) AS orders
     FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE(created_at) ORDER BY DATE(created_at)`,
  );
  const dailyMap = new Map(
    dailyRows.map((row) => [
      new Date(row.day).toISOString().slice(0, 10),
      { revenue: Number(row.revenue), orders: Number(row.orders) },
    ]),
  );
  const sales = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      day: key,
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      revenue: dailyMap.get(key)?.revenue || 0,
      orders: dailyMap.get(key)?.orders || 0,
    };
  });
  const statusRows = await query(
    "SELECT order_status AS status, COUNT(*) AS value FROM orders GROUP BY order_status",
  );
  const lowStock = await query(
    "SELECT id, name, stock FROM products WHERE stock <= 10 ORDER BY stock LIMIT 5",
  );
  return success(res, {
    stats: {
      totalRevenue: Number(orderStats.total_revenue || 0),
      totalOrders: Number(orderStats.total_orders || 0),
      totalProducts: Number(productStats.total_products || 0),
      totalCustomers: Number(customerStats.total_customers || 0),
      pendingOrders: Number(orderStats.pending_orders || 0),
      deliveredOrders: Number(orderStats.delivered_orders || 0),
    },
    recentOrders: recentRows.map(orderRow),
    sales,
    statusBreakdown: statusRows.map((row) => ({
      status: row.status,
      value: Number(row.value),
    })),
    lowStock,
  });
});

const listOrders = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const conditions = [];
  const values = [];
  if (status && status !== "all") {
    conditions.push("order_status = ?");
    values.push(status);
  }
  if (search) {
    conditions.push(
      "(order_number LIKE ? OR customer_name LIKE ? OR customer_email LIKE ?)",
    );
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  const rows = await query(
    `SELECT * FROM orders ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
     ORDER BY created_at DESC LIMIT 200`,
    values,
  );
  return success(res, { orders: rows.map(orderRow) });
});

const getOrder = asyncHandler(async (req, res) => {
  const data = await getOrderWithItems(req.params.id);
  if (!data) throw new ApiError("Order not found", 404);
  return success(res, data);
});

const updateOrder = [
  validate(schemas.orderUpdate),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const updated = await transaction(async (connection) => {
      const [rows] = await connection.execute(
        "SELECT * FROM orders WHERE id = ? FOR UPDATE",
        [req.params.id],
      );
      const current = rows[0];
      if (!current) throw new ApiError("Order not found", 404);
      const nextOrderStatus = input.orderStatus || current.order_status;
      let nextPaymentStatus = input.paymentStatus || current.payment_status;

      if (nextOrderStatus === "delivered" && current.payment_method === "cod") {
        nextPaymentStatus = "paid";
        await connection.execute(
          "UPDATE payments SET status = 'paid' WHERE order_id = ?",
          [current.id],
        );
      }
      if (
        input.orderStatus &&
        ["cancelled", "refunded"].includes(input.orderStatus) &&
        !["cancelled", "refunded"].includes(current.order_status)
      ) {
        await connection.execute(
          `UPDATE products p JOIN order_items oi ON oi.product_id = p.id
           SET p.stock = p.stock + oi.quantity WHERE oi.order_id = ?`,
          [current.id],
        );
      }
      if (input.orderStatus === "refunded") {
        nextPaymentStatus = "refunded";
        await connection.execute(
          "UPDATE payments SET status = 'refunded' WHERE order_id = ?",
          [current.id],
        );
      }
      await connection.execute(
        "UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?",
        [nextOrderStatus, nextPaymentStatus, current.id],
      );
      const [updatedRows] = await connection.execute(
        "SELECT * FROM orders WHERE id = ?",
        [current.id],
      );
      return orderRow(updatedRows[0]);
    });
    return success(res, { order: updated });
  }),
];

const listPayments = asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT p.*, o.order_number, o.customer_name, o.customer_email
     FROM payments p LEFT JOIN orders o ON o.id = p.order_id
     ORDER BY p.created_at DESC LIMIT 300`,
  );
  return success(res, {
    payments: rows.map((row) => ({
      ...paymentRow(row),
      orderNumber: row.order_number,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
    })),
  });
});

const getSettings = asyncHandler(async (_req, res) => {
  const rows = await query("SELECT setting_key, setting_value FROM settings");
  return success(res, {
    settings: Object.fromEntries(
      rows.map((row) => [row.setting_key, row.setting_value || ""]),
    ),
  });
});

const updateSettings = [
  validate(schemas.settings),
  asyncHandler(async (req, res) => {
    for (const [key, value] of Object.entries(req.validated.values)) {
      await query(
        `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value],
      );
    }
    return success(res, { saved: true });
  }),
];

module.exports = {
  dashboard,
  listOrders,
  getOrder,
  updateOrder,
  listPayments,
  getSettings,
  updateSettings,
};
