const { query, queryOne } = require("../config/database");
const { success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { sendContactEmail } = require("../services/email.service");

const createMessage = [
  validate(schemas.contact),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const senderType = input.senderType || "customer";
    const result = await query(
      "INSERT INTO contact_messages (name, email, phone, subject, message, sender_type) VALUES (?, ?, ?, ?, ?, ?)",
      [
        input.name,
        input.email,
        input.phone || null,
        input.subject || null,
        input.message,
        senderType,
      ],
    );
    sendContactEmail({
      name: input.name,
      email: input.email,
      phone: input.phone,
      subject: input.subject,
      message: input.message,
      senderType,
    }).catch((err) => {
      console.error("Contact email failed (non-fatal):", err.message);
    });
    return success(res, { id: result.insertId }, 201);
  }),
];

const listMessages = asyncHandler(async (_req, res) => {
  const rows = await query(
    "SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200",
  );
  return success(res, {
    messages: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      subject: row.subject,
      message: row.message,
      senderType: row.sender_type || "customer",
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
  });
});

const updateMessage = [
  validate(schemas.messageUpdate),
  asyncHandler(async (req, res) => {
    await query("UPDATE contact_messages SET status = ? WHERE id = ?", [
      req.validated.status,
      req.validated.id,
    ]);
    const row = await queryOne("SELECT * FROM contact_messages WHERE id = ?", [
      req.validated.id,
    ]);
    return success(res, { message: row });
  }),
];

const getPublicSettings = asyncHandler(async (_req, res) => {
  const rows = await query("SELECT setting_key, setting_value FROM settings");
  return success(res, {
    settings: Object.fromEntries(
      rows.map((row) => [row.setting_key, row.setting_value || ""]),
    ),
  });
});

const createReview = [
  validate(schemas.review),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const existing = await queryOne(
      "SELECT id FROM reviews WHERE product_id = ? AND user_id = ? LIMIT 1",
      [input.productId, req.user.id],
    );
    if (existing) {
      await query("UPDATE reviews SET rating = ?, comment = ? WHERE id = ?", [
        input.rating,
        input.comment || null,
        existing.id,
      ]);
    } else {
      await query(
        "INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)",
        [input.productId, req.user.id, input.rating, input.comment || null],
      );
    }
    const aggregate = await queryOne(
      `SELECT COALESCE(AVG(rating), 0) AS rating, COUNT(*) AS count
       FROM reviews WHERE product_id = ? AND is_approved = 1`,
      [input.productId],
    );
    const rating = Math.round(Number(aggregate.rating) * 100) / 100;
    await query(
      "UPDATE products SET rating = ?, review_count = ? WHERE id = ?",
      [rating, Number(aggregate.count), input.productId],
    );
    return success(res, {
      reviewed: true,
      rating,
      count: Number(aggregate.count),
    });
  }),
];

module.exports = {
  createMessage,
  listMessages,
  updateMessage,
  getPublicSettings,
  createReview,
};