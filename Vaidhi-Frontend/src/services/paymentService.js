import { api } from "./api";

export const paymentService = {
  verifyRazorpay: (payload) => api.post("/payments/razorpay/verify", payload),
  verifyCashfree: (payload) => api.post("/payments/cashfree/verify", payload),
  retry: (orderId) => api.post("/payments/retry", { orderId }),
};

export const adminService = {
  stats: () => api.get("/admin/stats"),
  orders: (params = {}) => api.get("/admin/orders", { params }),
  order: (id) => api.get(`/admin/orders/${id}`),
  updateOrder: (id, payload) => api.patch(`/admin/orders/${id}`, payload),
  customers: (params = {}) => api.get("/admin/customers", { params }),
  customer: (id) => api.get(`/admin/customers/${id}`),
  updateCustomer: (id, payload) => api.patch(`/admin/customers/${id}`, payload),
  payments: () => api.get("/admin/payments"),
  coupons: () => api.get("/admin/coupons"),
  createCoupon: (payload) => api.post("/admin/coupons", payload),
  updateCoupon: (id, payload) => api.patch(`/admin/coupons/${id}`, payload),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),
  messages: () => api.get("/admin/messages"),
  updateMessage: (payload) => api.patch("/admin/messages", payload),
  settings: () => api.get("/admin/settings"),
  updateSettings: (values) => api.put("/admin/settings", { values }),
};

export default paymentService;
