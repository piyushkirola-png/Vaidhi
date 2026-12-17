const { ApiError } = require("./response");
const { roundMoney } = require("./serializers");

function volumetricWeightKg(length, width, height) {
  const L = Number(length || 0);
  const W = Number(width || 0);
  const H = Number(height || 0);
  if (L <= 0 || W <= 0 || H <= 0) return 0;
  return roundMoney((L * W * H) / 5000);
}

// Build a single parcel from item rows.
// Actual weight = sum(item.weightKg * qty)
// Parcel dimensions = max per axis across items (not additive)
// Volumetric = L*W*H/5000
// Billed weight (for courier comparison/display) = max(actual, volumetric)
// NOTE: FShip API wants actual weight in shipment_Weight and volumetric in
// volumetric_Weight separately — see rateForCart / createShipmentForOrder.
function parcelFromItems(items) {
  let totalWeight = 0;
  let length = 0;
  let width = 0;
  let height = 0;

  for (const item of items) {
    const qty = Number(item.quantity || 1);
    const w = Number(item.weightKg ?? item.weight_kg ?? 0);
    if (!w || w <= 0) {
      throw new ApiError(
        `Delivery charge unavailable: "${item.name || item.product_name}" is missing shipping weight. Update the product.`,
        400,
      );
    }
    totalWeight += w * qty;
    length = Math.max(length, Number(item.lengthCm ?? item.length_cm ?? 0));
    width = Math.max(width, Number(item.widthCm ?? item.width_cm ?? 0));
    height = Math.max(height, Number(item.heightCm ?? item.height_cm ?? 0));
  }

  if (length <= 0 || width <= 0 || height <= 0) {
    throw new ApiError(
      "Delivery charge unavailable: a product is missing package dimensions. Update the product.",
      400,
    );
  }

  const volumetric = volumetricWeightKg(length, width, height);
  return {
    actualWeight: roundMoney(totalWeight),
    weight: roundMoney(totalWeight),
    length: roundMoney(length),
    width: roundMoney(width),
    height: roundMoney(height),
    volumetric,
    billedWeight: roundMoney(Math.max(totalWeight, volumetric)),
  };
}

module.exports = { volumetricWeightKg, parcelFromItems };