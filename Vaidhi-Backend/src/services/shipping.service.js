const { query, queryOne, transaction } = require("../config/database");
const { ApiError } = require("../utils/response");
const { fshipConfig, isFshipConfigured } = require("../config/fship.config");
const fship = require("./fship.service");
const { roundMoney } = require("../utils/serializers");
const { parcelFromItems, volumetricWeightKg } = require("../utils/package-calculator");

const TERMINAL_STATUSES = ["delivered", "rto delivered", "cancelled", "canceled"];

function isTerminalStatus(status) {
  if (!status) return false;
  return TERMINAL_STATUSES.includes(String(status).trim().toLowerCase());
}

function normalizePaymentMode(paymentMethod) {
  return String(paymentMethod || "").toLowerCase() === "cod" ? "COD" : "P";
}

function truthy(v) {
  if (v === true || v === 1) return true;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    return s === "true" || s === "yes" || s === "1" || s === "y";
  }
  return false;
}

function falsy(v) {
  if (v === false || v === 0) return true;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    return s === "false" || s === "no" || s === "0" || s === "n";
  }
  return false;
}

function extractRateFields(rate) {
  if (!rate) return null;
  const num = (v) =>
    v === null || v === undefined ? null : roundMoney(Number(v));
  return {
    shippingCharge: roundMoney(
      Number(rate.shipping_charge ?? rate.shippingCharge ?? 0),
    ),
    codCharge: num(rate.cod_charge ?? rate.codCharge ?? null),
    rtoCharge: num(rate.rto_charge ?? rate.rtoCharge ?? null),
    courierName: rate.courier_name ?? rate.courierName ?? null,
    courierId: rate.courierId ?? rate.courier_id ?? rate.id ?? null,
    serviceMode: rate.service_mode ?? rate.serviceMode ?? null,
  };
}

// Choose courier: for prepaid lowest shipping_charge; for COD lowest
// shipping_charge + cod_charge. Respect FSHIP_COURIER_ID override if set.
function pickCourierRate(rates, isCod) {
  const config = fshipConfig();
  const list = Array.isArray(rates) ? rates.slice() : [];
  if (!list.length) return null;
  if (config.courierId) {
    const match = list.find(
      (r) =>
        Number(r.courierId ?? r.courier_id ?? r.id) === config.courierId ||
        String(r.courier_name || r.courierName || "")
          .toLowerCase()
          .includes(String(config.courierId).toLowerCase()),
    );
    if (match) return match;
  }
  const totalOf = (r) => {
    const s = Number(r.shipping_charge ?? r.shippingCharge ?? 0);
    const c = isCod ? Number(r.cod_charge ?? r.codCharge ?? 0) : 0;
    return s + c;
  };
  let best = list[0];
  for (const rate of list) {
    if (totalOf(rate) < totalOf(best)) best = rate;
  }
  return best;
}

async function ensureServiceable(destinationPincode, paymentMode) {
  const config = fshipConfig();
  const result = await fship.pincodeServiceability(
    config.sourcePincode,
    destinationPincode,
  );
  if (!result || result.status === false) {
    throw new ApiError(
      (result && result.response) ||
        "Delivery is not available for this PIN code",
      400,
    );
  }
  const isCod = paymentMode === "COD";
  if (isCod && falsy(result.cod)) {
    throw new ApiError("Cash on Delivery is not available for this PIN code", 400);
  }
  if (!isCod && falsy(result.prepaid)) {
    throw new ApiError("Prepaid delivery is not available for this PIN code", 400);
  }
  if (falsy(result.pickup)) {
    throw new ApiError(
      "Pickup is not available from the warehouse for this PIN code",
      400,
    );
  }
  return result;
}

async function rateForCart(cart, pincode, paymentMethod) {
  if (!isFshipConfigured()) {
    throw new ApiError(
      "Delivery charge service is not configured. Contact support.",
      503,
    );
  }
  const config = fshipConfig();
  if (!config.sourcePincode || !/^\d{6}$/.test(config.sourcePincode)) {
    throw new ApiError(
      "Delivery charge service is missing a valid warehouse PIN. Contact support.",
      503,
    );
  }
  if (!/^\d{6}$/.test(String(pincode || ""))) {
    throw new ApiError("Enter a valid 6-digit PIN code to calculate delivery", 400);
  }
  const paymentMode = normalizePaymentMode(paymentMethod);
  const parcel = parcelFromItems(cart.items);

  await ensureServiceable(String(pincode), paymentMode);

  // Spec §4.10: send actual weight in shipment_Weight, volumetric in
  // volumetric_Weight separately. Do NOT put max() in both.
  const payload = {
    source_Pincode: config.sourcePincode,
    destination_Pincode: String(pincode),
    payment_Mode: paymentMode,
    amount: roundMoney(cart.subtotal),
    express_Type: config.expressType,
    shipment_Weight: parcel.actualWeight,
    shipment_Length: parcel.length,
    shipment_Width: parcel.width,
    shipment_Height: parcel.height,
    volumetric_Weight: parcel.volumetric,
  };

  let response;
  try {
    response = await fship.rateCalculator(payload);
  } catch (error) {
    const msg = error.message || "";
    if (/401|unauthor/i.test(msg)) {
      throw new ApiError(
        "FShip authentication failed. Check FSHIP_SIGNATURE / FSHIP_SIGNATURE_PREFIX on the server.",
        502,
      );
    }
    throw new ApiError(
      msg || "Could not calculate delivery charge for this PIN",
      502,
    );
  }

  const rates =
    (response && (response.shipment_rates || response.shipmentRates)) || [];
  const isCod = paymentMode === "COD";
  const chosen = pickCourierRate(rates, isCod);
  if (!chosen) {
    throw new ApiError("Delivery is not available for this PIN code", 400);
  }
  const fields = extractRateFields(chosen);
  const customerCharge = roundMoney(
    fields.shippingCharge + (isCod ? Number(fields.codCharge || 0) : 0),
  );
  return {
    ...fields,
    parcel,
    billedWeight: parcel.billedWeight,
    paymentMode,
    customerCharge,
    isCod,
    raw: chosen,
  };
}

async function createShipmentForOrder(orderId, { courierId } = {}) {
  if (!isFshipConfigured()) {
    throw new ApiError("FShip is not configured on the server", 503);
  }
  const config = fshipConfig();
  if (!config.pickAddressId) {
    throw new ApiError(
      "FShip pickup warehouse is not configured. Set FSHIP_PICKUP_ADDRESS_ID.",
      503,
    );
  }
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  if (order.waybill) {
    return {
      alreadyCreated: true,
      waybill: order.waybill,
      fshipOrderId: order.fship_order_id,
    };
  }
  const isCod = String(order.payment_method || "").toLowerCase() === "cod";
  if (!isCod && order.payment_status !== "paid") {
    throw new ApiError("Cannot create a shipment for an unpaid order", 400);
  }
  if (["cancelled", "refunded"].includes(String(order.order_status))) {
    throw new ApiError(
      "Cannot create a shipment for a cancelled/refunded order",
      400,
    );
  }

  const items = await query(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id",
    [orderId],
  );
  if (!items.length) throw new ApiError("Order has no items", 400);
  const address =
    typeof order.shipping_address === "string"
      ? JSON.parse(order.shipping_address)
      : order.shipping_address || {};
  const parcel = parcelFromItems(
    items.map((it) => ({
      name: it.product_name,
      quantity: it.quantity,
      weightKg: it.weight_kg,
      lengthCm: it.length_cm,
      widthCm: it.width_cm,
      heightCm: it.height_cm,
    })),
  );
  const products = items.map((it) => ({
    productId: String(it.product_id || ""),
    productName: it.product_name,
    unitPrice: Number(it.price),
    quantity: Number(it.quantity),
    productCategory: "",
    hsnCode: "",
    sku: "",
    taxRate: 0,
    productDiscount: 0,
  }));
  const payload = {
    customer_Name: order.customer_name,
    customer_Mobile: order.customer_phone,
    customer_Emailid: order.customer_email,
    customer_Address: [address.houseNo, address.street, address.addressLine]
      .filter(Boolean)
      .join(", "),
    landMark: "",
    customer_Address_Type: "Home",
    customer_PinCode: String(address.pincode || ""),
    customer_City: address.city || "",
    orderId: order.order_number,
    invoice_Number: order.order_number,
    payment_Mode: isCod ? 1 : 2,
    express_Type: config.expressType,
    is_Ndd: 0,
    order_Amount: Number(order.subtotal),
    tax_Amount: Number(order.tax_amount || 0),
    extra_Charges: Number(order.shipping_amount || 0),
    total_Amount: Number(order.total_amount),
    cod_Amount: isCod ? Number(order.total_amount) : 0,
    shipment_Weight: parcel.actualWeight,
    shipment_Length: parcel.length,
    shipment_Width: parcel.width,
    shipment_Height: parcel.height,
    volumetric_Weight: parcel.volumetric,
    latitude: 0,
    longitude: 0,
    pick_Address_ID: config.pickAddressId,
    return_Address_ID: config.returnAddressId || config.pickAddressId,
    products,
    courierId: Number(courierId || config.courierId || 0),
  };
  const response = await fship.createForwardOrder(payload);
  if (!response || response.status === false || !response.waybill) {
    throw new ApiError(
      (response && response.response) || "FShip could not create the shipment",
      502,
    );
  }
  await query(
    `UPDATE orders SET waybill = ?, fship_order_id = ?,
      courier_name = COALESCE(?, courier_name),
      shipping_status = COALESCE(?, shipping_status),
      shipping_status_code = COALESCE(?, shipping_status_code),
      shipment_created_at = NOW(),
      order_status = IF(order_status IN ('pending','confirmed'), 'processing', order_status)
     WHERE id = ?`,
    [
      response.waybill,
      response.apiorderid ? String(response.apiorderid) : null,
      response.courier_name || null,
      response.order_status || null,
      response.route_code || null,
      orderId,
    ],
  );
  return {
    alreadyCreated: false,
    waybill: response.waybill,
    fshipOrderId: response.apiorderid || null,
    routeCode: response.route_code || null,
    raw: response,
  };
}

async function registerPickupForOrder(orderId) {
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  if (!order.waybill)
    throw new ApiError("Create the shipment before registering pickup", 400);
  if (order.fship_pickup_order_id) {
    return {
      alreadyRegistered: true,
      waybill: order.waybill,
      pickupOrderId: order.fship_pickup_order_id,
    };
  }
  const response = await fship.registerPickup([order.waybill]);
  let pickupOrderId = null;
  if (
    response &&
    Array.isArray(response.apipickuporderids) &&
    response.apipickuporderids[0]
  ) {
    pickupOrderId = response.apipickuporderids[0].pickupOrderId ?? null;
  }
  await query(
    `UPDATE orders SET pickup_registered_at = NOW(),
      fship_pickup_order_id = COALESCE(?, fship_pickup_order_id)
     WHERE id = ?`,
    [pickupOrderId ? String(pickupOrderId) : null, orderId],
  );
  return {
    alreadyRegistered: false,
    waybill: order.waybill,
    pickupOrderId: pickupOrderId ? String(pickupOrderId) : null,
    raw: response,
  };
}

async function shippingLabelForOrder(orderId) {
  const order = await queryOne("SELECT waybill FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order || !order.waybill)
    throw new ApiError("No shipment label available", 400);
  const label = await fship.shippingLabel(order.waybill);
  return { waybill: order.waybill, label };
}

async function shippingLabelByPickupForOrder(orderId) {
  const order = await queryOne(
    "SELECT fship_pickup_order_id FROM orders WHERE id = ? LIMIT 1",
    [orderId],
  );
  if (!order || !order.fship_pickup_order_id)
    throw new ApiError("Register pickup first to fetch pickup label files", 400);
  const label = await fship.shippingLabelByPickupId(order.fship_pickup_order_id);
  return { pickupOrderId: order.fship_pickup_order_id, label };
}

async function cancelShipmentForOrder(orderId, reason) {
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  if (!order.waybill) throw new ApiError("No shipment to cancel", 400);
  const status = String(order.shipping_status || "").toLowerCase();
  if (!["", "booked", "manifested"].includes(status)) {
    throw new ApiError(
      "Shipment can only be cancelled while Booked or Manifested",
      400,
    );
  }
  const response = await fship.cancelOrder(order.waybill, reason || "");
  await query(
    `UPDATE orders SET shipping_status = 'Cancelled', order_status = 'cancelled',
      shipment_cancelled_at = NOW()
     WHERE id = ?`,
    [orderId],
  );
  return { waybill: order.waybill, raw: response };
}

async function reattemptForOrder(orderId, action, payload = {}) {
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  if (!order.fship_order_id)
    throw new ApiError("No FShip order id available for reattempt", 400);
  const allowed = ["re-attempt", "change-address", "change-phone", "rto"];
  if (!allowed.includes(action)) {
    throw new ApiError("Unsupported reattempt action", 400);
  }
  const body = {
    apiorderid: Number(order.fship_order_id),
    action,
    ...payload,
  };
  const response = await fship.reattemptOrder(body);
  return { response };
}

async function createReverseForOrder(orderId, payload) {
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  const items = await query(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id",
    [orderId],
  );
  if (!items.length) throw new ApiError("Order has no items", 400);
  const address =
    typeof order.shipping_address === "string"
      ? JSON.parse(order.shipping_address)
      : order.shipping_address || {};
  const parcel = parcelFromItems(
    items.map((it) => ({
      name: it.product_name,
      quantity: it.quantity,
      weightKg: it.weight_kg,
      lengthCm: it.length_cm,
      widthCm: it.width_cm,
      heightCm: it.height_cm,
    })),
  );
  const config = fshipConfig();
  const body = {
    customer_Name: order.customer_name,
    customer_Mobile: order.customer_phone,
    customer_Emailid: order.customer_email,
    customer_Address: [address.houseNo, address.street, address.addressLine]
      .filter(Boolean)
      .join(", "),
    landMark: "",
    customer_Address_Type: "Home",
    customer_PinCode: String(address.pincode || ""),
    customer_City: address.city || "",
    orderId: order.order_number,
    invoice_Number: order.order_number,
    order_Amount: Number(order.subtotal),
    tax_Amount: Number(order.tax_amount || 0),
    extra_Charges: 0,
    total_Amount: Number(order.total_amount),
    pickUpAddressId: config.pickAddressId,
    shipment_Weight: parcel.actualWeight,
    shipment_Length: parcel.length,
    shipment_Width: parcel.width,
    shipment_Height: parcel.height,
    volumetric_Weight: parcel.volumetric,
    products: items.map((it) => ({
      productId: String(it.product_id || ""),
      productName: it.product_name,
      quantity: Number(it.quantity),
      unitPrice: Number(it.price),
      productCategory: "",
      sku: "",
      hsnCode: "",
      taxRate: 0,
      productDiscount: 0,
      ...(payload.productExtra || {}),
    })),
    isQcRequired: Boolean(payload.isQcRequired),
    courierId: Number(payload.courierId || config.courierId || 0),
    isTaxIncluded: true,
  };
  return fship.createReverseOrder(body);
}

async function syncOrderTracking(orderId, { force = false } = {}) {
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  if (!order.waybill) return { order, tracking: [], synced: false };
  if (!force && isTerminalStatus(order.shipping_status)) {
    return { order, tracking: await readStoredTracking(orderId), synced: false };
  }
  const [summary, history] = await Promise.all([
    fship.shipmentSummary(order.waybill).catch(() => null),
    fship.trackingHistory(order.waybill).catch(() => null),
  ]);
  const summaryData = summary && summary.summary ? summary.summary : null;
  const scans =
    (history && (history.trackingdata || history.trackingData)) || [];
  await transaction(async (connection) => {
    if (summaryData) {
      await connection.execute(
        `UPDATE orders SET
           shipping_status = COALESCE(?, shipping_status),
           shipping_status_code = COALESCE(?, shipping_status_code),
           shipping_remark = COALESCE(?, shipping_remark),
           shipping_location = COALESCE(?, shipping_location),
           courier_name = COALESCE(?, courier_name),
           tracking_last_synced_at = NOW()
         WHERE id = ?`,
        [
          summaryData.status || null,
          summaryData.statuscode ? String(summaryData.statuscode) : null,
          summaryData.remark || null,
          summaryData.location || null,
          summaryData.fulfilledby || null,
          orderId,
        ],
      );
    } else {
      await connection.execute(
        "UPDATE orders SET tracking_last_synced_at = NOW() WHERE id = ?",
        [orderId],
      );
    }
    for (const scan of scans) {
      const dt = parseDate(scan.DateandTime || scan.dateandtime || scan.date);
      await connection.execute(
        `INSERT IGNORE INTO shipment_tracking
          (order_id, waybill, event_datetime, status, remark, location, shipment_journey)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          order.waybill,
          dt,
          scan.Status || scan.status || null,
          scan.Remark || scan.remark || null,
          scan.Location || scan.location || null,
          scan.shipmentJourney ?? scan.shipment_journey ?? null,
        ],
      );
    }
  });
  const updated = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  return {
    order: updated,
    tracking: await readStoredTracking(orderId),
    synced: true,
  };
}

function parseDate(value) {
  if (!value) return null;
  const d = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
}

async function readStoredTracking(orderId) {
  return query(
    `SELECT id, order_id, waybill, event_datetime, status, remark, location, shipment_journey
     FROM shipment_tracking WHERE order_id = ?
     ORDER BY event_datetime DESC, id DESC`,
    [orderId],
  );
}

async function syncAllOpenShipments() {
  const rows = await query(
    `SELECT id FROM orders
     WHERE waybill IS NOT NULL
       AND (shipping_status IS NULL OR LOWER(shipping_status) NOT IN ('delivered','rto delivered','cancelled','canceled'))`,
  );
  let synced = 0;
  for (const row of rows) {
    try {
      await syncOrderTracking(row.id, { force: true });
      synced += 1;
    } catch (error) {
      console.error(
        `FShip sync failed for order ${row.id}:`,
        error.message || error,
      );
    }
  }
  return { total: rows.length, synced };
}

module.exports = {
  isTerminalStatus,
  parcelFromItems,
  volumetricWeightKg,
  rateForCart,
  createShipmentForOrder,
  registerPickupForOrder,
  shippingLabelForOrder,
  shippingLabelByPickupForOrder,
  cancelShipmentForOrder,
  reattemptForOrder,
  createReverseForOrder,
  syncOrderTracking,
  syncAllOpenShipments,
  readStoredTracking,
};