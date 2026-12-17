const { fshipConfig } = require("../config/fship.config");
const { ApiError } = require("../utils/response");

function buildHeaders(usePrefix) {
  const { signature, signaturePrefix } = fshipConfig();
  if (!signature) {
    throw new ApiError("FShip is not configured on the server", 503);
  }
  const prefix = usePrefix ? signaturePrefix || "bearer" : "";
  return {
    "Content-Type": "application/json",
    signature: prefix ? `${prefix} ${signature}` : signature,
  };
}

async function rawRequest(method, path, body, usePrefix) {
  const { baseUrl, requestTimeout } = fshipConfig();
  const url = `${baseUrl}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), requestTimeout || 30000);
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: buildHeaders(usePrefix),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    if (error && error.name === "AbortError") {
      throw new ApiError("FShip request timed out", 504);
    }
    throw new ApiError(
      `FShip request failed: ${error.message || "network error"}`,
      502,
    );
  } finally {
    clearTimeout(timer);
  }
  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { raw: text };
    }
  }
  return { status: response.status, ok: response.ok, payload };
}

async function request(method, path, body) {
  const configuredPrefix = Boolean(
    (fshipConfig().signaturePrefix || "").trim(),
  );
  let result = await rawRequest(method, path, body, configuredPrefix);
  // Auto-fallback on 401: try the opposite signature format once.
  if (result.status === 401) {
    result = await rawRequest(method, path, body, !configuredPrefix);
  }
  if (!result.ok) {
    const message =
      (result.payload &&
        (result.payload.response ||
          result.payload.message ||
          result.payload.error)) ||
      `FShip returned ${result.status}`;
    const err = new ApiError(String(message), 502);
    err.fshipStatus = result.status;
    throw err;
  }
  return result.payload;
}

const post = (path, body) => request("POST", path, body);
const get = (path) => request("GET", path);

// --- 4.1 Courier list ---
async function getAllCouriers() {
  try {
    const data = await get("/api/getallcourier");
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.couriers)) return data.couriers;
    return data;
  } catch {
    return post("/api/getallcourier", {});
  }
}

// --- 4.2 / 4.3 Warehouse ---
async function addWarehouse(payload) {
  return post("/api/addwarehouse", payload);
}

async function updateWarehouse(payload) {
  return post("/api/updatewarehouse", payload);
}

// --- 4.11 Pincode serviceability ---
async function pincodeServiceability(sourcePincode, destinationPincode) {
  return post("/api/pincodeserviceability", {
    source_Pincode: String(sourcePincode),
    destination_Pincode: String(destinationPincode),
  });
}

// --- 4.10 Rate calculator ---
async function rateCalculator(payload) {
  return post("/api/ratecalculator", payload);
}

// --- 4.4 Create forward order ---
async function createForwardOrder(payload) {
  return post("/api/createforwardorder", payload);
}

// --- 4.5 Shipping label (by waybill) ---
async function shippingLabel(waybills) {
  const waybill = Array.isArray(waybills)
    ? waybills.join(",")
    : String(waybills || "");
  return post("/api/shippinglabel", { waybill });
}

// --- 4.13 Shipping label by pickup id ---
async function shippingLabelByPickupId(pickupOrderId) {
  const ids = Array.isArray(pickupOrderId)
    ? pickupOrderId.map((n) => Number(n))
    : [Number(pickupOrderId)];
  return post("/api/shippinglabelbypickupid", { pickupOrderId: ids });
}

// --- 4.6 Cancel ---
async function cancelOrder(waybill, reason) {
  return post("/api/cancelorder", { waybill, reason: reason || "" });
}

// --- 4.7 Register pickup ---
async function registerPickup(waybills) {
  const list = Array.isArray(waybills) ? waybills : [waybills];
  return post("/api/registerpickup", { waybills: list });
}

// --- 4.8 Tracking history ---
async function trackingHistory(waybill) {
  return post("/api/trackinghistory", { waybill });
}

// --- 4.9 Current status ---
async function shipmentSummary(waybill) {
  return post("/api/shipmentsummary", { waybill });
}

// --- 4.12 Reattempt / exception action ---
async function reattemptOrder(payload) {
  return post("/api/reattemptorder", payload);
}

// --- 4.14 Create reverse order ---
async function createReverseOrder(payload) {
  return post("/api/createreverseorder", payload);
}

module.exports = {
  getAllCouriers,
  addWarehouse,
  updateWarehouse,
  pincodeServiceability,
  rateCalculator,
  createForwardOrder,
  shippingLabel,
  shippingLabelByPickupId,
  cancelOrder,
  registerPickup,
  trackingHistory,
  shipmentSummary,
  reattemptOrder,
  createReverseOrder,
};