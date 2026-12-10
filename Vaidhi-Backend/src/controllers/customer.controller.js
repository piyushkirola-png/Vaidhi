const { query, queryOne } = require("../config/database");
const { success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { addressRow, publicUser } = require("../utils/serializers");

const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await query(
    "SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at",
    [req.user.id],
  );
  return success(res, { addresses: addresses.map(addressRow) });
});

const createAddress = [
  validate(schemas.address),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    if (input.isDefault) {
      await query("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [
        req.user.id,
      ]);
    }
    const result = await query(
      `INSERT INTO addresses (
      user_id, full_name, phone, email, house_no, street, address_line,
      city, state, pincode, is_default
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        input.fullName,
        input.phone,
        input.email || null,
        input.houseNo || null,
        input.street,
        input.addressLine || null,
        input.city,
        input.state,
        input.pincode,
        input.isDefault ? 1 : 0,
      ],
    );
    const address = await queryOne("SELECT * FROM addresses WHERE id = ?", [
      result.insertId,
    ]);
    return success(res, { address: addressRow(address) }, 201);
  }),
];

const deleteAddress = asyncHandler(async (req, res) => {
  const id = Number(req.query.id);
  if (id)
    await query("DELETE FROM addresses WHERE id = ? AND user_id = ?", [
      id,
      req.user.id,
    ]);
  return success(res, { deleted: true });
});

const listCustomers = asyncHandler(async (req, res) => {
  const search = String(req.query.search || "").trim();
  const values = [];
  let where = "u.role = 'customer'";
  if (search) {
    where += " AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)";
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  const rows = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.is_active, u.created_at,
            COUNT(DISTINCT o.id) AS order_count,
            COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_amount ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE ${where}
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
    values,
  );
  return success(res, {
    customers: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      orderCount: Number(row.order_count),
      totalSpent: Number(row.total_spent),
    })),
  });
});

const getCustomer = asyncHandler(async (req, res) => {
  const user = await queryOne("SELECT * FROM users WHERE id = ? LIMIT 1", [
    req.params.id,
  ]);
  if (!user) return success(res, { customer: null }, 404);
  const orderRows = await query(
    "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
    [user.id],
  );
  const addresses = await query("SELECT * FROM addresses WHERE user_id = ?", [
    user.id,
  ]);
  const { orderRow } = require("../utils/serializers");
  return success(res, {
    customer: publicUser(user),
    orders: orderRows.map(orderRow),
    addresses: addresses.map(addressRow),
  });
});

const updateCustomer = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  await query("UPDATE users SET is_active = ? WHERE id = ?", [
    isActive ? 1 : 0,
    req.params.id,
  ]);
  const user = await queryOne("SELECT * FROM users WHERE id = ?", [
    req.params.id,
  ]);
  return success(res, { customer: publicUser(user) });
});

module.exports = {
  listAddresses,
  createAddress,
  deleteAddress,
  listCustomers,
  getCustomer,
  updateCustomer,
};
