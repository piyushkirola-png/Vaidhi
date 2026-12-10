const { query, queryOne } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const {
  getOrCreateWishlist,
  addCartItem,
} = require("../services/order.service");

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user.id);
  const rows = await query(
    `SELECT wi.id, p.id AS product_id, p.name, p.slug, p.image, p.weight, p.price,
            p.discount_price, p.stock, p.is_active, p.short_description, wi.created_at
     FROM wishlist_items wi JOIN products p ON p.id = wi.product_id
     WHERE wi.wishlist_id = ? ORDER BY wi.created_at DESC`,
    [wishlist.id],
  );
  const items = rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    name: row.name,
    slug: row.slug,
    image: row.image,
    weight: row.weight,
    price: Number(row.price),
    discountPrice:
      row.discount_price === null ? null : Number(row.discount_price),
    stock: Number(row.stock),
    isActive: Boolean(row.is_active),
    shortDescription: row.short_description,
    createdAt: row.created_at,
  }));
  return success(res, {
    items,
    productIds: items.map((item) => item.productId),
  });
});

const addWishlistItem = [
  validate(schemas.wishlistItem),
  asyncHandler(async (req, res) => {
    const { productId, moveToCart } = req.validated;
    const wishlist = await getOrCreateWishlist(req.user.id);
    if (moveToCart) {
      await addCartItem(req.user.id, productId, 1);
      await query(
        "DELETE FROM wishlist_items WHERE wishlist_id = ? AND product_id = ?",
        [wishlist.id, productId],
      );
      return success(res, { moved: true });
    }
    const product = await queryOne("SELECT id FROM products WHERE id = ?", [
      productId,
    ]);
    if (!product) throw new ApiError("Product not found", 404);
    await query(
      "INSERT IGNORE INTO wishlist_items (wishlist_id, product_id) VALUES (?, ?)",
      [wishlist.id, productId],
    );
    return success(res, { added: true }, 201);
  }),
];

const removeWishlistItem = asyncHandler(async (req, res) => {
  const productId = Number(req.query.productId);
  if (productId) {
    const wishlist = await getOrCreateWishlist(req.user.id);
    await query(
      "DELETE FROM wishlist_items WHERE wishlist_id = ? AND product_id = ?",
      [wishlist.id, productId],
    );
  }
  return success(res, { removed: true });
});

module.exports = { getWishlist, addWishlistItem, removeWishlistItem };
