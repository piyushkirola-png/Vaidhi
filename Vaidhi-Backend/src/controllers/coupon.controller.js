const { query, queryOne } = require("../config/database");
const { success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { evaluateCoupon } = require("../services/order.service");

function couponRow(row) {
  return {
    id: row.id,
    code: row.code,
    description: row.description,
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    minOrderAmount: Number(row.min_order_amount),
    maxDiscount: row.max_discount === null ? null : Number(row.max_discount),
    usageLimit: row.usage_limit === null ? null : Number(row.usage_limit),
    usedCount: Number(row.used_count),
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

function mysqlDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 19).replace("T", " ");
}

const validateCoupon = [
  validate(schemas.couponValidation),
  asyncHandler(async (req, res) => {
    const result = await evaluateCoupon(
      req.validated.code,
      req.validated.subtotal,
    );
    if (!result.valid)
      return success(res, { valid: false, message: result.message });
    return success(res, {
      valid: true,
      code: result.coupon.code,
      description: result.coupon.description,
      discount: result.discount,
    });
  }),
];

const listCoupons = asyncHandler(async (_req, res) => {
  const rows = await query("SELECT * FROM coupons ORDER BY created_at DESC");
  return success(res, { coupons: rows.map(couponRow) });
});

const createCoupon = [
  validate(schemas.coupon),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const result = await query(
      `INSERT INTO coupons (
        code, description, discount_type, discount_value, min_order_amount,
        max_discount, usage_limit, expires_at, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.code.toUpperCase(),
        input.description || null,
        input.discountType,
        input.discountValue,
        input.minOrderAmount ?? 0,
        input.maxDiscount ?? null,
        input.usageLimit ?? null,
        mysqlDate(input.expiresAt),
        input.isActive === false ? 0 : 1,
      ],
    );
    const coupon = await queryOne("SELECT * FROM coupons WHERE id = ?", [
      result.insertId,
    ]);
    return success(res, { coupon: couponRow(coupon) }, 201);
  }),
];

const updateCoupon = [
  validate(schemas.couponUpdate),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const mapping = {
      description: "description",
      discountType: "discount_type",
      discountValue: "discount_value",
      minOrderAmount: "min_order_amount",
      maxDiscount: "max_discount",
      usageLimit: "usage_limit",
      isActive: "is_active",
    };
    const updates = [];
    const values = [];
    for (const [key, column] of Object.entries(mapping)) {
      if (input[key] === undefined) continue;
      updates.push(`${column} = ?`);
      values.push(key === "isActive" ? (input[key] ? 1 : 0) : input[key]);
    }
    if (input.code) {
      updates.push("code = ?");
      values.push(input.code.toUpperCase());
    }
    if (input.expiresAt !== undefined) {
      updates.push("expires_at = ?");
      values.push(mysqlDate(input.expiresAt));
    }
    if (updates.length) {
      values.push(req.params.id);
      await query(
        `UPDATE coupons SET ${updates.join(", ")} WHERE id = ?`,
        values,
      );
    }
    const coupon = await queryOne("SELECT * FROM coupons WHERE id = ?", [
      req.params.id,
    ]);
    return success(res, { coupon: couponRow(coupon) });
  }),
];

const deleteCoupon = asyncHandler(async (req, res) => {
  await query("DELETE FROM coupons WHERE id = ?", [req.params.id]);
  return success(res, { deleted: true });
});

module.exports = {
  validateCoupon,
  listCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
