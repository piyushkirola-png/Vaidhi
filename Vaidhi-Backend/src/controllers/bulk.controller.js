const { query, queryOne } = require("../config/database");
const { success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");

const createEnquiry = [
  validate(schemas.bulkEnquiry),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const result = await query(
      `INSERT INTO bulk_enquiries
        (name, email, phone, company, gstin, city, quantity, message, items)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.name,
        input.email,
        input.phone,
        input.company || null,
        input.gstin || null,
        input.city || null,
        input.quantity || null,
        input.message || null,
        input.items ? JSON.stringify(input.items) : null,
      ],
    );
    return success(res, { id: result.insertId }, 201);
  }),
];

const listEnquiries = asyncHandler(async (_req, res) => {
  const rows = await query(
    "SELECT * FROM bulk_enquiries ORDER BY created_at DESC LIMIT 200",
  );
  return success(res, {
    enquiries: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      company: row.company,
      gstin: row.gstin,
      city: row.city,
      quantity: row.quantity,
      message: row.message,
      items: typeof row.items === "string" ? JSON.parse(row.items) : row.items,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
  });
});

const updateEnquiry = [
  validate(schemas.bulkEnquiryUpdate),
  asyncHandler(async (req, res) => {
    await query("UPDATE bulk_enquiries SET status = ? WHERE id = ?", [
      req.validated.status,
      req.validated.id,
    ]);
    const row = await queryOne("SELECT * FROM bulk_enquiries WHERE id = ?", [
      req.validated.id,
    ]);
    return success(res, { enquiry: row });
  }),
];

module.exports = { createEnquiry, listEnquiries, updateEnquiry };