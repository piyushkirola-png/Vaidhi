import { api } from "./api";

export const shippingService = {
  rate: (payload) => api.post("/shipping/rate", payload),
  tracking: (orderId, refresh = false) =>
    api.get(`/orders/${orderId}/tracking${refresh ? "?refresh=1" : ""}`),
  adminCreateShipment: (orderId, payload = {}) =>
    api.post(`/admin/orders/${orderId}/shipment`, payload),
  adminRegisterPickup: (orderId) =>
    api.post(`/admin/orders/${orderId}/shipment/pickup`, {}),
  adminCancelShipment: (orderId, reason = "") =>
    api.post(`/admin/orders/${orderId}/shipment/cancel`, { reason }),
  adminLabel: (orderId) => api.get(`/admin/orders/${orderId}/shipment/label`),
  adminLabelByPickup: (orderId) =>
    api.get(`/admin/orders/${orderId}/shipment/label-by-pickup`),
  adminReattempt: (orderId, payload) =>
    api.post(`/admin/orders/${orderId}/shipment/reattempt`, payload),
  adminReverse: (orderId, payload) =>
    api.post(`/admin/orders/${orderId}/shipment/reverse`, payload),
  adminRefreshTracking: (orderId) =>
    api.post(`/admin/orders/${orderId}/tracking/refresh`, {}),
  adminCouriers: () => api.get(`/admin/couriers`),
};

export default shippingService;