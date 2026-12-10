import { api } from "./api";

export const orderService = {
  list: () => api.get("/orders"),
  get: (id) => api.get(`/orders/${id}`),
  create: (payload) => api.post("/orders", payload),
  validateCoupon: (code, subtotal) =>
    api.post("/coupons/validate", { code, subtotal }),
  retryPayment: (orderId) => api.post("/payments/retry", { orderId }),
  verifyRazorpay: (payload) => api.post("/payments/razorpay/verify", payload),
  verifyCashfree: (payload) => api.post("/payments/cashfree/verify", payload),
};

export default orderService;
