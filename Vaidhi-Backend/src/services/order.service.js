const { query, queryOne, transaction } = require("../config/database");
const { ApiError } = require("../utils/response");
const {
  generateOrderNumber,
  orderItemRow,
  orderRow,
  paymentRow,
  roundMoney,
  sellingPrice,
} = require("../utils/serializers");
const {
  razorpayConfig,
  isRazorpayConfigured,
  isCashfreeConfigured,
} = require("../config/payment.config");
const razorpayService = require("./razorpay.service");
const cashfreeService = require("./cashfree.service");
const { sendInvoiceEmail } = require("./email.service");
const { rateForCart } = require("./shipping.service");

async function getOrCreateCart(userId) {
  let cart = await queryOne("SELECT * FROM carts WHERE user_id = ? LIMIT 1", [
    userId,
  ]);
  if (!cart) {
    const result = await query("INSERT INTO carts (user_id) VALUES (?)", [
      userId,
    ]);
    cart = await queryOne("SELECT * FROM carts WHERE id = ?", [
      result.insertId,
    ]);
  }
  return cart;
}

async function getOrCreateWishlist(userId) {
  let wishlist = await queryOne(
    "SELECT * FROM wishlists WHERE user_id = ? LIMIT 1",
    [userId],
  );
  if (!wishlist) {
    const result = await query("INSERT INTO wishlists (user_id) VALUES (?)", [
      userId,
    ]);
    wishlist = await queryOne("SELECT * FROM wishlists WHERE id = ?", [
      result.insertId,
    ]);
  }
  return wishlist;
}

function cartTotals(items) {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.lineTotal, 0),
  );
  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    shipping: 0,
    total: subtotal,
  };
}

async function getCart(userId) {
  const cart = await getOrCreateCart(userId);
  const rows = await query(
    `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.slug, p.image, p.weight,
            p.weight_kg, p.length_cm, p.width_cm, p.height_cm,
            p.price, p.discount_price, p.stock, p.is_active, p.moq, p.quantity_step
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.created_at ASC`,
    [cart.id],
  );
  const items = rows.map((row) => {
    const price = Number(row.price);
    const discountPrice =
      row.discount_price === null ? null : Number(row.discount_price);
    const quantity = Number(row.quantity);
    return {
      id: row.id,
      productId: row.product_id,
      quantity,
      name: row.name,
      slug: row.slug,
      image: row.image,
      weight: row.weight,
      weightKg: row.weight_kg === null ? null : Number(row.weight_kg),
      lengthCm: row.length_cm === null ? null : Number(row.length_cm),
      widthCm: row.width_cm === null ? null : Number(row.width_cm),
      heightCm: row.height_cm === null ? null : Number(row.height_cm),
      price,
      discountPrice,
      stock: Number(row.stock),
      moq: Number(row.moq || 1),
      quantityStep: Number(row.quantity_step || 1),
      isActive: Boolean(row.is_active),
      lineTotal: roundMoney(sellingPrice(row) * quantity),
    };
  });
  return { cart, ...cartTotals(items) };
}

async function addCartItem(userId, productId, quantity = 1) {
  const product = await queryOne(
    "SELECT * FROM products WHERE id = ? AND is_active = 1 LIMIT 1",
    [productId],
  );
  if (!product) throw new ApiError("Product is unavailable", 400);
  if (Number(product.stock) < 1)
    throw new ApiError("This product is out of stock", 400);
  const cart = await getOrCreateCart(userId);
  const existing = await queryOne(
    "SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1",
    [cart.id, productId],
  );
  const nextQuantity = Math.min(
    (existing ? Number(existing.quantity) : 0) + quantity,
    Number(product.stock),
  );
  if (existing) {
    await query("UPDATE cart_items SET quantity = ? WHERE id = ?", [
      nextQuantity,
      existing.id,
    ]);
  } else {
    await query(
      "INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)",
      [cart.id, productId, nextQuantity],
    );
  }
  return getCart(userId);
}

async function setCartItemQuantity(userId, itemId, quantity) {
  const cart = await getOrCreateCart(userId);
  const item = await queryOne(
    `SELECT ci.id, ci.product_id, p.stock FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.id = ? AND ci.cart_id = ? LIMIT 1`,
    [itemId, cart.id],
  );
  if (!item) throw new ApiError("Cart item not found", 404);
  if (quantity < 1) {
    await query("DELETE FROM cart_items WHERE id = ?", [itemId]);
  } else {
    await query("UPDATE cart_items SET quantity = ? WHERE id = ?", [
      Math.min(quantity, Math.max(Number(item.stock), 1)),
      itemId,
    ]);
  }
  return getCart(userId);
}

async function removeCartItem(userId, itemId) {
  const cart = await getOrCreateCart(userId);
  await query("DELETE FROM cart_items WHERE id = ? AND cart_id = ?", [
    itemId,
    cart.id,
  ]);
  return getCart(userId);
}

async function clearCart(userId) {
  const cart = await getOrCreateCart(userId);
  await query("DELETE FROM cart_items WHERE cart_id = ?", [cart.id]);
  return getCart(userId);
}

async function evaluateCoupon(code, subtotal) {
  const coupon = await queryOne(
    "SELECT * FROM coupons WHERE code = ? AND is_active = 1 LIMIT 1",
    [String(code).toUpperCase()],
  );
  if (!coupon)
    return { valid: false, message: "This coupon code is not valid" };
  const now = new Date();
  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return { valid: false, message: "This coupon is not active yet" };
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return { valid: false, message: "This coupon has expired" };
  }
  if (
    coupon.usage_limit !== null &&
    Number(coupon.used_count) >= Number(coupon.usage_limit)
  ) {
    return { valid: false, message: "This coupon has reached its usage limit" };
  }
  if (subtotal < Number(coupon.min_order_amount)) {
    return {
      valid: false,
      message: `Add items worth ₹${Math.ceil(Number(coupon.min_order_amount) - subtotal)} more to use this coupon`,
    };
  }
  let discount =
    coupon.discount_type === "percentage"
      ? (subtotal * Number(coupon.discount_value)) / 100
      : Number(coupon.discount_value);
  if (coupon.max_discount !== null) {
    discount = Math.min(discount, Number(coupon.max_discount));
  }
  return {
    valid: true,
    coupon,
    discount: Math.min(roundMoney(discount), subtotal),
  };
}

function validateCheckout(input, items) {
  if (!items.length) throw new ApiError("Your cart is empty", 400);
  for (const item of items) {
    if (!item.isActive)
      throw new ApiError(`${item.name} is no longer available`, 400);
    if (item.quantity > item.stock) {
      throw new ApiError(
        `Only ${item.stock} unit(s) of ${item.name} are available`,
        400,
      );
    }
    if (item.moq > 1 && item.quantity < item.moq) {
      throw new ApiError(
        `${item.name} has a minimum order quantity of ${item.moq}`,
        400,
      );
    }
    if (item.quantityStep > 1 && item.quantity % item.quantityStep !== 0) {
      throw new ApiError(
        `${item.name} must be ordered in multiples of ${item.quantityStep}`,
        400,
      );
    }
  }
  return input;
}

async function createOrderFromCart(user, input) {
  const cart = await getCart(user.id);
  validateCheckout(input, cart.items);
  const subtotal = cart.subtotal;

  // --- Idempotency check (SAFE: reuse only if same cart amount) ---
  const existing = await queryOne(
    "SELECT * FROM orders WHERE user_id = ? AND idempotency_key = ? LIMIT 1",
    [user.id, input.idempotencyKey],
  );
  if (existing) {
    const sameAmount =
      Math.abs(Number(existing.subtotal) - Number(subtotal)) < 1;
    if (sameAmount) {
      return { order: orderRow(existing), duplicate: true };
    }
    // Different cart amount → detach old key so a new order is created
    await query("UPDATE orders SET idempotency_key = NULL WHERE id = ?", [
      existing.id,
    ]);
  }

  let discount = 0;
  let coupon = null;
  if (input.couponCode) {
    const result = await evaluateCoupon(input.couponCode, subtotal);
    if (!result.valid) throw new ApiError(result.message, 400);
    discount = result.discount;
    coupon = result.coupon;
  }

  // Pass-through delivery charge from FShip (blocks checkout on failure).
  const rate = await rateForCart(cart, input.pincode, input.paymentMethod);
  const shippingAmount = Number(rate.customerCharge);
  const fshipShippingCost = Number(rate.shippingCharge);
  const fshipCodCharge =
    rate.codCharge === null || rate.codCharge === undefined
      ? null
      : Number(rate.codCharge);

  const totalAmount = roundMoney(subtotal - discount + shippingAmount);
  const orderNumber = generateOrderNumber();
  const shippingAddress = {
    fullName: input.fullName,
    phone: input.phone,
    email: input.email,
    houseNo: input.houseNo || "",
    street: input.street,
    addressLine: input.addressLine || "",
    city: input.city,
    state: input.state,
    pincode: input.pincode,
  };

  const orderId = await transaction(async (connection) => {
    const [result] = await connection.execute(
      `INSERT INTO orders (
        order_number, idempotency_key, user_id, customer_name, customer_email,
        customer_phone, shipping_address, subtotal, discount_amount, shipping_amount,
        fship_shipping_cost, fship_cod_charge,
        tax_amount, total_amount, coupon_code, payment_method, payment_status,
        order_status, payment_gateway, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderNumber,
        input.idempotencyKey,
        user.id,
        input.fullName,
        input.email,
        input.phone,
        JSON.stringify(shippingAddress),
        subtotal,
        discount,
        shippingAmount,
        fshipShippingCost,
        fshipCodCharge,
        totalAmount,
        coupon ? input.couponCode.toUpperCase() : null,
        input.paymentMethod,
        input.paymentMethod === "cod" ? "pending" : "created",
        input.paymentMethod === "cod" ? "confirmed" : "pending",
        input.paymentMethod === "cod" ? null : input.paymentMethod,
        input.notes || null,
      ],
    );
    const createdOrderId = result.insertId;

    for (const item of cart.items) {
      const [stockResult] = await connection.execute(
        "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
        [item.quantity, item.productId, item.quantity],
      );
      if (!stockResult.affectedRows) {
        throw new ApiError(`${item.name} just went out of stock`, 409);
      }
      await connection.execute(
        `INSERT INTO order_items (
          order_id, product_id, product_name, product_image, weight,
          weight_kg, length_cm, width_cm, height_cm,
          price, quantity, total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          createdOrderId,
          item.productId,
          item.name,
          item.image,
          item.weight,
          item.weightKg,
          item.lengthCm,
          item.widthCm,
          item.heightCm,
          sellingPrice(item),
          item.quantity,
          item.lineTotal,
        ],
      );
    }

    if (coupon) {
      await connection.execute(
        "INSERT INTO coupon_usage (coupon_id, user_id, order_id, discount_amount) VALUES (?, ?, ?, ?)",
        [coupon.id, user.id, createdOrderId, discount],
      );
      await connection.execute(
        "UPDATE coupons SET used_count = used_count + 1 WHERE id = ?",
        [coupon.id],
      );
    }

    if (input.paymentMethod === "cod") {
      await connection.execute(
        `INSERT INTO payments (order_id, user_id, gateway, amount, currency, status, method)
         VALUES (?, ?, 'cod', ?, 'INR', 'pending', 'cod')`,
        [createdOrderId, user.id, totalAmount],
      );
      await connection.execute("DELETE FROM cart_items WHERE cart_id = ?", [
        cart.cart.id,
      ]);
    }
    return createdOrderId;
  });

  const order = await queryOne("SELECT * FROM orders WHERE id = ?", [orderId]);
  const orderObj = orderRow(order);
  if (input.paymentMethod === "cod") {
    try {
      const items = await query(
        "SELECT * FROM order_items WHERE order_id = ? ORDER BY id",
        [orderId],
      );
      await sendInvoiceEmail(orderObj, items);
    } catch (error) {
      console.error("COD invoice email failed (non-fatal):", error.message);
    }
  }
  return { order: orderObj, duplicate: false };
}

async function attachGatewayOrder(order) {
  if (order.paymentMethod === "cod") return { type: "cod" };
  if (order.paymentStatus === "paid")
    return { type: "already_paid", orderId: order.id };

  if (order.paymentMethod === "razorpay") {
    if (!isRazorpayConfigured()) {
      throw new ApiError("Razorpay is not configured on the server", 503);
    }
    const gatewayOrder = await razorpayService.createOrder({
      amount: order.totalAmount,
      receipt: order.orderNumber,
      notes: { orderId: String(order.id), orderNumber: order.orderNumber },
    });
    await transaction(async (connection) => {
      await connection.execute(
        "UPDATE orders SET gateway_order_id = ? WHERE id = ?",
        [gatewayOrder.id, order.id],
      );
      await connection.execute(
        `INSERT INTO payments (order_id, user_id, gateway, gateway_order_id, amount, currency, status)
         VALUES (?, ?, 'razorpay', ?, ?, 'INR', 'created')`,
        [order.id, order.userId, gatewayOrder.id, order.totalAmount],
      );
    });
    const config = razorpayConfig();
    return {
      type: "razorpay",
      orderId: order.id,
      orderNumber: order.orderNumber,
      keyId: config.keyId,
      gatewayOrderId: gatewayOrder.id,
      amount: gatewayOrder.amount,
      currency: gatewayOrder.currency,
      merchantName: config.merchantName,
      merchantVpa: config.merchantVpa,
      prefill: {
        name: order.customerName,
        email: order.customerEmail,
        contact: order.customerPhone,
      },
    };
  }

  if (order.paymentMethod === "cashfree") {
    if (!isCashfreeConfigured()) {
      throw new ApiError(
        "Cashfree is not configured. Add Cashfree test credentials to backend/.env",
        503,
      );
    }
    const gatewayOrderId =
      `${order.orderNumber}-${Date.now().toString(36)}`.slice(0, 45);
    const returnUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/account/orders/${order.id}?gateway=cashfree&order_id=${gatewayOrderId}`;
    const gatewayOrder = await cashfreeService.createOrder({
      orderId: gatewayOrderId,
      amount: order.totalAmount,
      customer: {
        id: order.userId || order.id,
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
      },
      returnUrl,
    });
    await transaction(async (connection) => {
      await connection.execute(
        "UPDATE orders SET gateway_order_id = ? WHERE id = ?",
        [gatewayOrderId, order.id],
      );
      await connection.execute(
        `INSERT INTO payments (order_id, user_id, gateway, gateway_order_id, amount, currency, status, raw_response)
         VALUES (?, ?, 'cashfree', ?, ?, 'INR', 'created', ?)`,
        [
          order.id,
          order.userId,
          gatewayOrderId,
          order.totalAmount,
          JSON.stringify({
            environment: process.env.CASHFREE_ENV || "sandbox",
          }),
        ],
      );
    });
    return {
      type: "cashfree",
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentSessionId: gatewayOrder.payment_session_id,
      gatewayOrderId,
      environment: process.env.CASHFREE_ENV || "sandbox",
    };
  }

  throw new ApiError("Unsupported payment method", 400);
}

async function markOrderPaid({
  orderId,
  gateway,
  gatewayOrderId,
  gatewayPaymentId,
  signature,
  method,
  rawResponse,
}) {
  const result = await transaction(async (connection) => {
    const [orders] = await connection.execute(
      "SELECT * FROM orders WHERE id = ? FOR UPDATE",
      [orderId],
    );
    const order = orders[0];
    if (!order) throw new ApiError("Order not found", 404);
    if (order.payment_status === "paid") {
      return { order: orderRow(order), alreadyPaid: true };
    }
    await connection.execute(
      `UPDATE orders SET payment_status = 'paid',
        order_status = IF(order_status = 'pending', 'confirmed', order_status)
       WHERE id = ?`,
      [orderId],
    );
    const [paymentRows] = await connection.execute(
      `SELECT * FROM payments WHERE order_id = ? AND gateway = ?
       ${gatewayOrderId ? "AND gateway_order_id = ?" : ""}
       ORDER BY id DESC LIMIT 1`,
      gatewayOrderId ? [orderId, gateway, gatewayOrderId] : [orderId, gateway],
    );
    if (paymentRows[0]) {
      await connection.execute(
        `UPDATE payments SET gateway_payment_id = COALESCE(?, gateway_payment_id),
          signature = COALESCE(?, signature), method = COALESCE(?, method),
          status = 'paid', raw_response = COALESCE(?, raw_response)
         WHERE id = ?`,
        [
          gatewayPaymentId || null,
          signature || null,
          method || null,
          rawResponse ? JSON.stringify(rawResponse) : null,
          paymentRows[0].id,
        ],
      );
    } else {
      await connection.execute(
        `INSERT INTO payments (
          order_id, user_id, gateway, gateway_order_id, gateway_payment_id,
          signature, amount, currency, status, method, raw_response
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', 'paid', ?, ?)`,
        [
          orderId,
          order.user_id,
          gateway,
          gatewayOrderId || null,
          gatewayPaymentId || null,
          signature || null,
          order.total_amount,
          method || null,
          rawResponse ? JSON.stringify(rawResponse) : null,
        ],
      );
    }
    if (order.user_id) {
      const [carts] = await connection.execute(
        "SELECT id FROM carts WHERE user_id = ? LIMIT 1",
        [order.user_id],
      );
      if (carts[0]) {
        await connection.execute("DELETE FROM cart_items WHERE cart_id = ?", [
          carts[0].id,
        ]);
      }
    }
    const [updatedRows] = await connection.execute(
      "SELECT * FROM orders WHERE id = ?",
      [orderId],
    );
    return { order: orderRow(updatedRows[0]), alreadyPaid: false };
  });

  if (!result.alreadyPaid) {
    try {
      const items = await query(
        "SELECT * FROM order_items WHERE order_id = ? ORDER BY id",
        [orderId],
      );
      await sendInvoiceEmail(result.order, items);
    } catch (error) {
      console.error("Invoice email failed (non-fatal):", error.message);
    }
  }
  return result;
}

async function getOrderWithItems(orderId, user = null) {
  const raw = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!raw) return null;
  if (user && user.role !== "admin" && Number(raw.user_id) !== Number(user.id))
    return null;
  const itemRows = await query(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id",
    [orderId],
  );
  const paymentRows = await query(
    "SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC",
    [orderId],
  );
  return {
    order: orderRow(raw),
    items: itemRows.map(orderItemRow),
    payments: paymentRows.map(paymentRow),
  };
}

async function restockOrderItems(orderId) {
  await query(
    `UPDATE products p
     JOIN order_items oi ON oi.product_id = p.id
     SET p.stock = p.stock + oi.quantity
     WHERE oi.order_id = ?`,
    [orderId],
  );
}

async function resendInvoice(orderId) {
  const { sendInvoiceEmail } = require("./email.service");
  const order = await queryOne("SELECT * FROM orders WHERE id = ? LIMIT 1", [
    orderId,
  ]);
  if (!order) throw new ApiError("Order not found", 404);
  const items = await query(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id",
    [orderId],
  );
  await sendInvoiceEmail(orderRow(order), items);
  return { sent: true, to: order.customer_email };
}

async function addBulkCartItems(userId, items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError("Add at least one product to your bulk order", 400);
  }
  if (items.length > 20) {
    throw new ApiError("A bulk order can contain at most 20 products", 400);
  }

  const cart = await getOrCreateCart(userId);
  const productIds = items.map((item) => Number(item.productId));
  const uniqueIds = [...new Set(productIds)];
  if (uniqueIds.length !== productIds.length) {
    throw new ApiError(
      "Each product can appear only once in a bulk order",
      400,
    );
  }

  const placeholders = uniqueIds.map(() => "?").join(",");
  const products = await query(
    `SELECT * FROM products WHERE id IN (${placeholders}) AND is_active = 1`,
    uniqueIds,
  );
  const productMap = new Map(products.map((p) => [Number(p.id), p]));

  const errors = [];
  const normalized = [];
  for (const item of items) {
    const product = productMap.get(Number(item.productId));
    if (!product) {
      errors.push(`Product ${item.productId} is unavailable`);
      continue;
    }
    const qty = Number(item.quantity);
    const stock = Number(product.stock);
    const moq = Number(product.moq || 1);
    const step = Number(product.quantity_step || 1);

    if (!Number.isInteger(qty) || qty < 1) {
      errors.push(`${product.name}: quantity must be a positive integer`);
      continue;
    }
    if (stock < 1) {
      errors.push(`${product.name} is out of stock`);
      continue;
    }
    if (qty > stock) {
      errors.push(`${product.name}: only ${stock} unit(s) available`);
      continue;
    }
    if (moq > 1 && qty < moq) {
      errors.push(`${product.name}: minimum order quantity is ${moq}`);
      continue;
    }
    if (step > 1 && qty % step !== 0) {
      errors.push(`${product.name}: quantity must be a multiple of ${step}`);
      continue;
    }
    normalized.push({ productId: Number(product.id), quantity: qty });
  }

  if (errors.length) {
    throw new ApiError(errors.join(" · "), 400);
  }

  await transaction(async (connection) => {
    for (const item of normalized) {
      const [existingRows] = await connection.execute(
        "SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1",
        [cart.id, item.productId],
      );
      const existing = existingRows[0];
      const product = productMap.get(item.productId);
      const nextQty = Math.min(
        (existing ? Number(existing.quantity) : 0) + item.quantity,
        Number(product.stock),
      );
      if (existing) {
        await connection.execute(
          "UPDATE cart_items SET quantity = ? WHERE id = ?",
          [nextQty, existing.id],
        );
      } else {
        await connection.execute(
          "INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)",
          [cart.id, item.productId, nextQty],
        );
      }
    }
  });

  return getCart(userId);
}

module.exports = {
  getOrCreateCart,
  getOrCreateWishlist,
  getCart,
  addCartItem,
  setCartItemQuantity,
  removeCartItem,
  clearCart,
  evaluateCoupon,
  createOrderFromCart,
  attachGatewayOrder,
  markOrderPaid,
  getOrderWithItems,
  restockOrderItems,
  resendInvoice,
  addBulkCartItems,
};
