const { z } = require("zod");
const { ApiError } = require("./response");

function validate(schema, source = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(
        new ApiError(
          "Validation failed",
          422,
          result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        ),
      );
    }
    req.validated = result.data;
    return next();
  };
}

const email = z.string().trim().email().max(190);
const password = z.string().min(6).max(100);
const optionalText = (max = 5000) => z.string().max(max).optional().nullable();

const dims = {
  weightKg: z.coerce.number().positive(),
  lengthCm: z.coerce.number().positive(),
  widthCm: z.coerce.number().positive(),
  heightCm: z.coerce.number().positive(),
};
const dimsOptional = {
  weightKg: z.coerce.number().positive().optional(),
  lengthCm: z.coerce.number().positive().optional(),
  widthCm: z.coerce.number().positive().optional(),
  heightCm: z.coerce.number().positive().optional(),
};

const schemas = {
  register: z.object({
    name: z.string().trim().min(2).max(120),
    email,
    password,
    phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
  }),
  login: z.object({ email, password: z.string().min(1) }),
  profile: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(6).max(100).optional(),
  }),
  address: z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(8).max(20),
    email: z.string().email().max(190).optional().or(z.literal("")).nullable(),
    houseNo: optionalText(120),
    street: z.string().trim().min(3).max(255),
    addressLine: optionalText(1000),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
    isDefault: z.boolean().optional(),
  }),
  category: z.object({
    name: z.string().trim().min(2).max(120),
    slug: z.string().max(160).optional().or(z.literal("")),
    description: optionalText(2000),
    image: optionalText(2000),
    sortOrder: z.coerce.number().int().optional(),
    isActive: z.boolean().optional(),
  }),
  categoryUpdate: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: z.string().max(160).optional(),
    description: optionalText(2000),
    image: optionalText(2000),
    sortOrder: z.coerce.number().int().optional(),
    isActive: z.boolean().optional(),
  }),
  product: z.object({
    name: z.string().trim().min(2).max(1000),
    slug: z.string().max(200).optional().or(z.literal("")),
    categoryId: z.coerce.number().int().positive().nullable().optional(),
    ingredients: optionalText(3000),
    weight: z.string().trim().min(1).max(60),
    ...dims,
    price: z.coerce.number().positive(),
    discountPrice: z.coerce.number().nonnegative().nullable().optional(),
    expiryDate: z.string().optional().nullable(),
    image: optionalText(2000),
    images: z.array(z.string().max(2000)).max(4).optional(),
    shortDescription: optionalText(1000),
    description: optionalText(20000),
    careInstructions: optionalText(5000),
    stock: z.coerce.number().int().nonnegative().optional(),
    isFeatured: z.boolean().optional(),
    isBestSelling: z.boolean().optional(),
    isActive: z.boolean().optional(),
    moq: z.coerce.number().int().min(1).max(10000).optional(),
    quantityStep: z.coerce.number().int().min(1).max(10000).optional(),
  }),
  productUpdate: z.object({
    name: z.string().trim().min(2).max(1000).optional(),
    slug: z.string().max(200).optional(),
    categoryId: z.coerce.number().int().positive().nullable().optional(),
    ingredients: optionalText(3000),
    weight: z.string().trim().min(1).max(60).optional(),
    ...dimsOptional,
    price: z.coerce.number().positive().optional(),
    discountPrice: z.coerce.number().nonnegative().nullable().optional(),
    expiryDate: z.string().optional().nullable(),
    image: optionalText(2000),
    images: z.array(z.string().max(2000)).max(4).optional(),
    shortDescription: optionalText(1000),
    description: optionalText(20000),
    careInstructions: optionalText(5000),
    stock: z.coerce.number().int().nonnegative().optional(),
    isFeatured: z.boolean().optional(),
    isBestSelling: z.boolean().optional(),
    isActive: z.boolean().optional(),
    moq: z.coerce.number().int().min(1).max(10000).optional(),
    quantityStep: z.coerce.number().int().min(1).max(10000).optional(),
  }),
  cartItem: z.object({
    productId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(1).max(999).optional(),
  }),
  cartUpdate: z.object({
    itemId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(0).max(999),
  }),
  cartBulk: z.object({
    items: z
      .array(
        z.object({
          productId: z.coerce.number().int().positive(),
          quantity: z.coerce.number().int().min(1).max(999),
        }),
      )
      .min(1)
      .max(20),
  }),
  wishlistItem: z.object({
    productId: z.coerce.number().int().positive(),
    moveToCart: z.boolean().optional(),
  }),
  couponValidation: z.object({
    code: z.string().trim().min(2).max(40),
    subtotal: z.coerce.number().nonnegative(),
  }),
  checkout: z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    email: email,
    houseNo: optionalText(120),
    street: z.string().trim().min(3).max(255),
    addressLine: optionalText(1000),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
    paymentMethod: z.enum(["cod", "razorpay", "cashfree"]),
    couponCode: z.string().max(40).optional().or(z.literal("")),
    notes: optionalText(2000),
    idempotencyKey: z.string().min(8).max(80),
  }),
  review: z.object({
    productId: z.coerce.number().int().positive(),
    rating: z.coerce.number().int().min(1).max(5),
    comment: optionalText(3000),
  }),
  contact: z.object({
    name: z.string().trim().min(2).max(120),
    email,
    phone: z.string().max(20).optional().or(z.literal("")),
    subject: z.string().max(1000).optional().or(z.literal("")),
    message: z.string().trim().min(10).max(5000),
    senderType: z
      .enum(["customer", "seller", "bulk_buyer", "distributor", "other"])
      .optional(),
  }),
  coupon: z.object({
    code: z.string().trim().min(2).max(40),
    description: optionalText(1000),
    discountType: z.enum(["percentage", "flat"]),
    discountValue: z.coerce.number().positive(),
    minOrderAmount: z.coerce.number().nonnegative().optional(),
    maxDiscount: z.coerce.number().nonnegative().nullable().optional(),
    usageLimit: z.coerce.number().int().nonnegative().nullable().optional(),
    expiresAt: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
  }),
  couponUpdate: z.object({
    code: z.string().trim().min(2).max(40).optional(),
    description: optionalText(1000),
    discountType: z.enum(["percentage", "flat"]).optional(),
    discountValue: z.coerce.number().positive().optional(),
    minOrderAmount: z.coerce.number().nonnegative().optional(),
    maxDiscount: z.coerce.number().nonnegative().nullable().optional(),
    usageLimit: z.coerce.number().int().nonnegative().nullable().optional(),
    expiresAt: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
  }),
  orderUpdate: z.object({
    orderStatus: z
      .enum([
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ])
      .optional(),
    paymentStatus: z
      .enum(["pending", "created", "paid", "failed", "refunded"])
      .optional(),
  }),
  bulkEnquiry: z.object({
    name: z.string().trim().min(2).max(120),
    email,
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    company: optionalText(190),
    gstin: optionalText(40),
    city: optionalText(100),
    quantity: optionalText(80),
    message: optionalText(5000),
    items: z
      .array(
        z.object({
          productId: z.coerce.number().int().positive(),
          quantity: z.coerce.number().int().min(1).max(999999),
        }),
      )
      .max(50)
      .optional(),
  }),
  bulkEnquiryUpdate: z.object({
    id: z.coerce.number().int().positive(),
    status: z.enum(["new", "contacted", "quoted", "closed"]),
  }),
  settings: z.object({ values: z.record(z.string(), z.string().max(3000)) }),
  messageUpdate: z.object({
    id: z.coerce.number().int().positive(),
    status: z.enum(["new", "read", "resolved"]),
  }),
  idParam: z.object({ id: z.coerce.number().int().positive() }),
  paymentVerify: z.object({
    orderId: z.coerce.number().int().positive(),
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
  }),
  cashfreeVerify: z.object({
    orderId: z.coerce.number().int().positive(),
    gatewayOrderId: z.string().optional(),
  }),
  retryPayment: z.object({ orderId: z.coerce.number().int().positive() }),
  // --- Shipping (FShip pass-through + tracking) ---
  shippingRate: z.object({
    pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
    paymentMethod: z.enum(["cod", "razorpay", "cashfree"]),
    courierId: z.coerce.number().int().positive().optional(),
  }),
  shippingCreate: z.object({
    courierId: z.coerce.number().int().positive().optional(),
  }),
  shippingCancel: z.object({
    reason: z.string().max(500).optional(),
  }),
};

module.exports = { validate, schemas };
