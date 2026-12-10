import { api } from "./api";

export const cartService = {
  get: () => api.get("/cart"),
  add: (productId, quantity = 1) => api.post("/cart", { productId, quantity }),
  update: (itemId, quantity) => api.patch("/cart", { itemId, quantity }),
  remove: (itemId) => api.delete(`/cart?itemId=${itemId}`),
  clear: () => api.delete("/cart"),
};

export const wishlistService = {
  get: () => api.get("/wishlist"),
  add: (productId) => api.post("/wishlist", { productId }),
  remove: (productId) => api.delete(`/wishlist?productId=${productId}`),
  moveToCart: (productId) =>
    api.post("/wishlist", { productId, moveToCart: true }),
};

export default cartService;
