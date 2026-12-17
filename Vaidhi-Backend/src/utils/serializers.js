function slugify(value = "") {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-$/g, "")
    .slice(0, 180);
}

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function generateOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `MK-${stamp}-${random}`;
}

function sellingPrice(product) {
  const price = Number(product.price || 0);
  const discount = Number(product.discount_price ?? product.discountPrice ?? 0);
  return discount > 0 && discount < price ? discount : price;
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: Boolean(user.is_active),
    createdAt: user.created_at,
  };
}

function bool(value) {
  return Boolean(Number(value));
}

function addressRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    houseNo: row.house_no,
    street: row.street,
    addressLine: row.address_line,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function assetUrl(value) {
  if (!value) return value;
  if (value.startsWith("/uploads")) {
    return `${process.env.BACKEND_URL || "http://localhost:5000"}${value}`;
  }
  return value;
}

function productRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name || null,
    categorySlug: row.category_slug || null,
    name: row.name,
    slug: row.slug,
    ingredients: row.ingredients,
    weight: row.weight,
    weightKg:
      row.weight_kg === null || row.weight_kg === undefined
        ? null
        : Number(row.weight_kg),
    lengthCm:
      row.length_cm === null || row.length_cm === undefined
        ? null
        : Number(row.length_cm),
    widthCm:
      row.width_cm === null || row.width_cm === undefined
        ? null
        : Number(row.width_cm),
    heightCm:
      row.height_cm === null || row.height_cm === undefined
        ? null
        : Number(row.height_cm),
    price: Number(row.price),
    discountPrice:
      row.discount_price === null ? null : Number(row.discount_price),
    expiryDate: row.expiry_date
      ? new Date(row.expiry_date).toISOString().slice(0, 10)
      : null,
    image: assetUrl(row.image),
    shortDescription: row.short_description,
    description: row.description,
    careInstructions: row.care_instructions,
    stock: Number(row.stock),
    isFeatured: bool(row.is_featured),
    isBestSelling: bool(row.is_best_selling),
    isActive: bool(row.is_active),
    rating: Number(row.rating || 0),
    reviewCount: Number(row.review_count || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    moq: Number(row.moq || 1),
    quantityStep: Number(row.quantity_step || 1),
  };
}

function orderRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    shippingAddress:
      typeof row.shipping_address === "string"
        ? JSON.parse(row.shipping_address)
        : row.shipping_address,
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount),
    shippingAmount: Number(row.shipping_amount),
    fshipShippingCost:
      row.fship_shipping_cost === null || row.fship_shipping_cost === undefined
        ? null
        : Number(row.fship_shipping_cost),
    fshipCodCharge:
      row.fship_cod_charge === null || row.fship_cod_charge === undefined
        ? null
        : Number(row.fship_cod_charge),
    taxAmount: Number(row.tax_amount),
    totalAmount: Number(row.total_amount),
    couponCode: row.coupon_code,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    paymentGateway: row.payment_gateway,
    gatewayOrderId: row.gateway_order_id,
    waybill: row.waybill || null,
    fshipOrderId: row.fship_order_id || null,
    courierId: row.courier_id || null,
    courierName: row.courier_name || null,
    shippingStatus: row.shipping_status || null,
    shippingStatusCode: row.shipping_status_code || null,
    shippingRemark: row.shipping_remark || null,
    shippingLocation: row.shipping_location || null,
    trackingLastSyncedAt: row.tracking_last_synced_at || null,
    pickupRegisteredAt: row.pickup_registered_at || null,
    fshipPickupOrderId: row.fship_pickup_order_id || null,
    fshipRouteCode: row.fship_route_code || null,
    shipmentCreatedAt: row.shipment_created_at || null,
    shipmentCancelledAt: row.shipment_cancelled_at || null,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function orderItemRow(row) {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    productName: row.product_name,
    productImage: assetUrl(row.product_image),
    weight: row.weight,
    weightKg:
      row.weight_kg === null || row.weight_kg === undefined
        ? null
        : Number(row.weight_kg),
    lengthCm:
      row.length_cm === null || row.length_cm === undefined
        ? null
        : Number(row.length_cm),
    widthCm:
      row.width_cm === null || row.width_cm === undefined
        ? null
        : Number(row.width_cm),
    heightCm:
      row.height_cm === null || row.height_cm === undefined
        ? null
        : Number(row.height_cm),
    price: Number(row.price),
    quantity: Number(row.quantity),
    total: Number(row.total),
    createdAt: row.created_at,
  };
}

function paymentRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    gateway: row.gateway,
    gatewayOrderId: row.gateway_order_id,
    gatewayPaymentId: row.gateway_payment_id,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status,
    method: row.method,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = {
  addressRow,
  assetUrl,
  slugify,
  roundMoney,
  generateOrderNumber,
  sellingPrice,
  publicUser,
  bool,
  productRow,
  orderRow,
  orderItemRow,
  paymentRow,
};