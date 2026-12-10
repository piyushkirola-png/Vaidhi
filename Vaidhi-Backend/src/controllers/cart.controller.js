const { success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const orderService = require("../services/order.service");

const getCart = asyncHandler(async (req, res) => {
  const cart = await orderService.getCart(req.user.id);
  const { cart: _cart, ...data } = cart;
  return success(res, data);
});

const addItem = [
  validate(schemas.cartItem),
  asyncHandler(async (req, res) => {
    const cart = await orderService.addCartItem(
      req.user.id,
      req.validated.productId,
      req.validated.quantity ?? 1,
    );
    const { cart: _cart, ...data } = cart;
    return success(res, data, 201);
  }),
];

const updateItem = [
  validate(schemas.cartUpdate),
  asyncHandler(async (req, res) => {
    const cart = await orderService.setCartItemQuantity(
      req.user.id,
      req.validated.itemId,
      req.validated.quantity,
    );
    const { cart: _cart, ...data } = cart;
    return success(res, data);
  }),
];

const addBulk = [
  validate(schemas.cartBulk),
  asyncHandler(async (req, res) => {
    const cart = await orderService.addBulkCartItems(
      req.user.id,
      req.validated.items,
    );
    const { cart: _cart, ...data } = cart;
    return success(res, data, 201);
  }),
];

const deleteItem = asyncHandler(async (req, res) => {
  const itemId = Number(req.query.itemId);
  const cart = itemId
    ? await orderService.removeCartItem(req.user.id, itemId)
    : await orderService.clearCart(req.user.id);
  const { cart: _cart, ...data } = cart;
  return success(res, data);
});

module.exports = { getCart, addItem, updateItem, deleteItem, addBulk };
