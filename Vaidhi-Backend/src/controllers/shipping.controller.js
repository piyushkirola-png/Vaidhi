const { query, queryOne } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { orderRow } = require("../utils/serializers");
const { getCart } = require("../services/order.service");
const shippingService = require("../services/shipping.service");
const { trackingRow } = require("../utils/shipping.serializers");

const rate = [
  validate(schemas.shippingRate),
  asyncHandler(async (req, res) => {
    const cart = await getCart(req.user.id);
    if (!cart.items.length) throw new ApiError("Your cart is empty", 400);
    const quote = await shippingService.rateForCart(
      cart,
      req.validated.pincode,
      req.validated.paymentMethod,
    );
    return success(res, {
      shippingCharge: quote.shippingCharge,
      codCharge: quote.codCharge,
      rtoCharge: quote.rtoCharge,
      customerCharge: quote.customerCharge,
      courierName: quote.courierName,
      courierId: quote.courierId,
      serviceMode: quote.serviceMode,
      paymentMode: quote.paymentMode,
      parcel: quote.parcel,
    });
  }),
];

// Customer: GET /api/orders/:id/tracking
const customerTracking = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  if (
    req.user.role !== "admin" &&
    Number(order.user_id) !== Number(req.user.id)
  ) {
    throw new ApiError("Order not found", 404);
  }
  const force = req.query.refresh === "1" || req.query.refresh === "true";
  if (order.waybill) {
    await shippingService
      .syncOrderTracking(orderId, { force })
      .catch(() => undefined);
  }
  const updated = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  const rows = await shippingService.readStoredTracking(orderId);
  return success(res, {
    waybill: updated.waybill || null,
    courierName: updated.courier_name || null,
    shippingStatus: updated.shipping_status || null,
    shippingStatusCode: updated.shipping_status_code || null,
    shippingRemark: updated.shipping_remark || null,
    shippingLocation: updated.shipping_location || null,
    trackingLastSyncedAt: updated.tracking_last_synced_at || null,
    tracking: rows.map(trackingRow),
  });
});

// Admin: create shipment
const adminCreateShipment = [
  validate(schemas.shippingCreate),
  asyncHandler(async (req, res) => {
    const orderId = Number(req.params.id);
    const result = await shippingService.createShipmentForOrder(orderId);
    const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
      orderId,
    ]);
    return success(res, {
      waybill: result.waybill,
      alreadyCreated: result.alreadyCreated,
      order: orderRow(order),
    });
  }),
];

// Admin: register pickup
const adminRegisterPickup = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const result = await shippingService.registerPickupForOrder(orderId);
  return success(res, { waybill: result.waybill, registered: true });
});

// Admin: cancel shipment
const adminCancelShipment = [
  validate(schemas.shippingCancel),
  asyncHandler(async (req, res) => {
    const orderId = Number(req.params.id);
    const result = await shippingService.cancelShipmentForOrder(
      orderId,
      req.validated.reason,
    );
    return success(res, { waybill: result.waybill, cancelled: true });
  }),
];

// Admin: force refresh tracking
const adminRefreshTracking = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const result = await shippingService.syncOrderTracking(orderId, {
    force: true,
  });
  const rows = await shippingService.readStoredTracking(orderId);
  return success(res, {
    waybill: result.order.waybill || null,
    courierName: result.order.courier_name || null,
    shippingStatus: result.order.shipping_status || null,
    shippingStatusCode: result.order.shipping_status_code || null,
    shippingRemark: result.order.shipping_remark || null,
    shippingLocation: result.order.shipping_location || null,
    trackingLastSyncedAt: result.order.tracking_last_synced_at || null,
    tracking: rows.map(trackingRow),
  });
});

// Admin: label
const adminLabel = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const order = await queryOne("SELECT waybill FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order || !order.waybill)
    throw new ApiError("No shipment label available", 400);
  const fship = require("../services/fship.service");
  const label = await fship.shippingLabel(order.waybill);
  return success(res, { waybill: order.waybill, label });
});

// Admin: list couriers (for inspection / selection)
const adminCouriers = asyncHandler(async (_req, res) => {
  const fship = require("../services/fship.service");
  const couriers = await fship.getAllCouriers();
  return success(res, { couriers });
});

const adminLabelByPickup = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const result = await shippingService.shippingLabelByPickupForOrder(orderId);
  return success(res, result);
});

const adminReattempt = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const { action, ...rest } = req.body || {};
  const result = await shippingService.reattemptForOrder(orderId, action, rest);
  return success(res, result);
});

const adminReverse = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const result = await shippingService.createReverseForOrder(orderId, req.body || {});
  return success(res, result);
});

const adminWarehouse = asyncHandler(async (req, res) => {
  const fship = require("../services/fship.service");
  const { warehouseId, ...rest } = req.body || {};
  const result = warehouseId
    ? await fship.updateWarehouse({ warehouseId, ...rest })
    : await fship.addWarehouse(rest);
  return success(res, result);
});

module.exports = {
  rate,
  customerTracking,
  adminCreateShipment,
  adminRegisterPickup,
  adminCancelShipment,
  adminRefreshTracking,
  adminLabel: asyncHandler(async (req, res) => {
    const result = await shippingService.shippingLabelForOrder(Number(req.params.id));
    return success(res, result);
  }),
  adminLabelByPickup,
  adminReattempt,
  adminReverse,
  adminWarehouse,
  adminCouriers,
};