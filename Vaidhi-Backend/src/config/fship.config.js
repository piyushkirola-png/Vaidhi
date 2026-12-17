function fshipConfig() {
  const environment = process.env.FSHIP_ENV || "staging";
  const baseUrl =
    process.env.FSHIP_BASE_URL ||
    (environment === "production"
      ? "https://capi.fship.in"
      : "https://capi-qc.fship.in");
  const signature = (
    process.env.FSHIP_API_KEY ||
    process.env.FSHIP_SIGNATURE ||
    ""
  ).trim();
  const pickId =
    process.env.FSHIP_PICKUP_ADDRESS_ID ||
    process.env.FSHIP_PICK_ADDRESS_ID ||
    "";
  const returnId =
    process.env.FSHIP_RETURN_ADDRESS_ID || pickId || "";
  return {
    environment,
    baseUrl: baseUrl.replace(/\/+$/, ""),
    signature,
    signaturePrefix: (process.env.FSHIP_SIGNATURE_PREFIX || "").trim(),
    pickAddressId: pickId ? Number(pickId) : null,
    returnAddressId: returnId ? Number(returnId) : null,
    sourcePincode: (process.env.FSHIP_SOURCE_PINCODE || "").trim(),
    expressType: (process.env.FSHIP_EXPRESS_TYPE || "surface").trim(),
    courierId: process.env.FSHIP_COURIER_ID
      ? Number(process.env.FSHIP_COURIER_ID)
      : null,
    syncIntervalMinutes: Number(process.env.FSHIP_SYNC_INTERVAL_MINUTES || 30),
    requestTimeout: Number(process.env.FSHIP_REQUEST_TIMEOUT || 30000),
  };
}

function isFshipConfigured() {
  const c = fshipConfig();
  return Boolean(c.signature && c.baseUrl);
}

module.exports = { fshipConfig, isFshipConfigured };