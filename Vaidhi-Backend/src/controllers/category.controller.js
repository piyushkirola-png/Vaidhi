const { query, queryOne } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { slugify, assetUrl } = require("../utils/serializers");

function categoryRow(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: assetUrl(row.image),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(row.product_count !== undefined
      ? { productCount: Number(row.product_count) }
      : {}),
  };
}

const listCategories = asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT c.*, COUNT(p.id) AS product_count
     FROM categories c LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id ORDER BY c.sort_order, c.name`,
  );
  return success(res, { categories: rows.map(categoryRow) });
});

const createCategory = [
  validate(schemas.category),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const result = await query(
      `INSERT INTO categories (name, slug, description, image, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`,
      [
        input.name,
        input.slug ? slugify(input.slug) : slugify(input.name),
        input.description || null,
        input.image || null,
        input.isActive === false ? 0 : 1,
        input.sortOrder ?? 0,
      ],
    );
    const category = await queryOne("SELECT * FROM categories WHERE id = ?", [
      result.insertId,
    ]);
    return success(res, { category: categoryRow(category) }, 201);
  }),
];

const updateCategory = [
  validate(schemas.categoryUpdate),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const mapping = {
      name: "name",
      description: "description",
      image: "image",
      sortOrder: "sort_order",
      isActive: "is_active",
    };
    const updates = [];
    const values = [];
    for (const [key, column] of Object.entries(mapping)) {
      if (input[key] === undefined) continue;
      updates.push(`${column} = ?`);
      values.push(key === "isActive" ? (input[key] ? 1 : 0) : input[key]);
    }
    if (input.slug) {
      updates.push("slug = ?");
      values.push(slugify(input.slug));
    }
    if (updates.length) {
      values.push(req.params.id);
      await query(
        `UPDATE categories SET ${updates.join(", ")} WHERE id = ?`,
        values,
      );
    }
    const category = await queryOne("SELECT * FROM categories WHERE id = ?", [
      req.params.id,
    ]);
    if (!category) throw new ApiError("Category not found", 404);
    return success(res, { category: categoryRow(category) });
  }),
];

const deleteCategory = asyncHandler(async (req, res) => {
  await query("DELETE FROM categories WHERE id = ?", [req.params.id]);
  return success(res, { deleted: true });
});

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
