const { query, queryOne } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { productRow, slugify } = require("../utils/serializers");

const productSelect = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

const listProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort = "newest",
    featured,
    bestSelling,
  } = req.query;
  const conditions = ["p.is_active = 1"];
  const values = [];
  if (search) {
    conditions.push("(p.name LIKE ? OR p.short_description LIKE ?)");
    values.push(`%${search}%`, `%${search}%`);
  }
  if (category) {
    const cat = await queryOne(
      "SELECT id FROM categories WHERE slug = ? LIMIT 1",
      [category],
    );
    if (!cat) return success(res, { products: [] });
    conditions.push("p.category_id = ?");
    values.push(cat.id);
  }
  if (minPrice) {
    conditions.push("COALESCE(p.discount_price, p.price) >= ?");
    values.push(Number(minPrice));
  }
  if (maxPrice) {
    conditions.push("COALESCE(p.discount_price, p.price) <= ?");
    values.push(Number(maxPrice));
  }
  if (featured === "true") conditions.push("p.is_featured = 1");
  if (bestSelling === "true") conditions.push("p.is_best_selling = 1");
  const orderBy =
    {
      price_asc: "COALESCE(p.discount_price, p.price) ASC",
      price_desc: "COALESCE(p.discount_price, p.price) DESC",
      popularity: "p.review_count DESC",
      discount:
        "((p.price - COALESCE(p.discount_price, p.price)) / p.price) DESC",
      newest: "p.created_at DESC",
    }[sort] || "p.created_at DESC";
  const limit = Math.min(Number(req.query.limit) || 60, 100);
  const rows = await query(
    `${productSelect} WHERE ${conditions.join(" AND ")} ORDER BY ${orderBy} LIMIT ?`,
    [...values, limit],
  );
  return success(res, { products: rows.map(productRow) });
});

const getProduct = asyncHandler(async (req, res) => {
  const key = req.params.id;
  const numericId = Number(key);
  const row = await queryOne(
    `${productSelect} WHERE ${Number.isInteger(numericId) && numericId > 0 ? "p.id = ?" : "p.slug = ?"} LIMIT 1`,
    [key],
  );
  if (!row || !row.is_active) throw new ApiError("Product not found", 404);
  const images = await query(
    "SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order, id",
    [row.id],
  );
  const reviews = await query(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS customer_name
     FROM reviews r LEFT JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ? AND r.is_approved = 1
     ORDER BY r.created_at DESC LIMIT 20`,
    [row.id],
  );
  return success(res, {
    product: productRow(row),
    images,
    reviews: reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.created_at,
      customerName: review.customer_name,
    })),
  });
});

async function uniqueSlug(name, requestedSlug, excludeId = null) {
  const base = slugify(requestedSlug || name) || `product-${Date.now()}`;
  let slug = base;
  let suffix = 2;
  while (true) {
    const row = await queryOne(
      `SELECT id FROM products WHERE slug = ? ${excludeId ? "AND id <> ?" : ""} LIMIT 1`,
      excludeId ? [slug, excludeId] : [slug],
    );
    if (!row) return slug;
    slug = `${base}-${suffix++}`;
  }
}

const createProduct = [
  validate(schemas.product),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    if (input.discountPrice && input.discountPrice >= input.price) {
      throw new ApiError(
        "Discount price must be lower than the original price",
        400,
      );
    }
    const slug = await uniqueSlug(input.name, input.slug);
    const result = await query(
      `INSERT INTO products (
      category_id, name, slug, ingredients, weight, price, discount_price, expiry_date,
      image, short_description, description, care_instructions, stock, moq, quantity_step,
      is_featured, is_best_selling, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.categoryId || null,
        input.name,
        slug,
        input.ingredients || null,
        input.weight,
        input.price,
        input.discountPrice || null,
        input.expiryDate || null,
        input.image || null,
        input.shortDescription || null,
        input.description || null,
        input.careInstructions || null,
        input.stock ?? 0,
        input.moq ?? 1,
        input.quantityStep ?? 1,
        input.isFeatured ? 1 : 0,
        input.isBestSelling ? 1 : 0,
        input.isActive === false ? 0 : 1,
      ],
    );
    const product = await queryOne("SELECT * FROM products WHERE id = ?", [
      result.insertId,
    ]);
    return success(res, { product: productRow(product) }, 201);
  }),
];

const updateProduct = [
  validate(schemas.productUpdate),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const current = await queryOne("SELECT * FROM products WHERE id = ?", [
      req.params.id,
    ]);
    if (!current) throw new ApiError("Product not found", 404);
    const nextPrice = input.price ?? Number(current.price);
    if (
      input.discountPrice !== undefined &&
      input.discountPrice !== null &&
      input.discountPrice >= nextPrice
    ) {
      throw new ApiError(
        "Discount price must be lower than the original price",
        400,
      );
    }
    const mapping = {
      categoryId: "category_id",
      name: "name",
      ingredients: "ingredients",
      weight: "weight",
      price: "price",
      discountPrice: "discount_price",
      expiryDate: "expiry_date",
      image: "image",
      shortDescription: "short_description",
      description: "description",
      careInstructions: "care_instructions",
      stock: "stock",
      moq: "moq",
      quantityStep: "quantity_step",
      isFeatured: "is_featured",
      isBestSelling: "is_best_selling",
      isActive: "is_active",
    };
    const updates = [];
    const values = [];
    for (const [key, column] of Object.entries(mapping)) {
      if (input[key] === undefined) continue;
      let value = input[key];
      if (["isFeatured", "isBestSelling", "isActive"].includes(key))
        value = value ? 1 : 0;
      if (value === "") value = null;
      updates.push(`${column} = ?`);
      values.push(value);
    }
    if (input.slug) {
      updates.push("slug = ?");
      values.push(
        await uniqueSlug(input.name || current.name, input.slug, current.id),
      );
    }
    if (updates.length) {
      values.push(current.id);
      await query(
        `UPDATE products SET ${updates.join(", ")} WHERE id = ?`,
        values,
      );
    }
    const product = await queryOne("SELECT * FROM products WHERE id = ?", [
      current.id,
    ]);
    return success(res, { product: productRow(product) });
  }),
];

const deleteProduct = asyncHandler(async (req, res) => {
  await query("DELETE FROM products WHERE id = ?", [req.params.id]);
  return success(res, { deleted: true });
});

const listAdminProducts = asyncHandler(async (req, res) => {
  const { search, stock } = req.query;
  const conditions = [];
  const values = [];
  if (search) {
    conditions.push("(name LIKE ? OR slug LIKE ?)");
    values.push(`%${search}%`, `%${search}%`);
  }
  if (stock === "low") conditions.push("stock <= 10");
  if (stock === "out") conditions.push("stock = 0");
  const rows = await query(
    `SELECT * FROM products ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
     ORDER BY created_at DESC`,
    values,
  );
  return success(res, { products: rows.map(productRow) });
});

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError("Choose an image to upload", 400);
  return success(
    res,
    {
      url: `${process.env.BACKEND_URL || "http://localhost:5000"}/uploads/products/${req.file.filename}`,
    },
    201,
  );
});

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  listAdminProducts,
  uploadImage,
};
