require("dotenv").config();
const path = require("node:path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const { initDatabase } = require("./src/config/init-database");
const { queryOne } = require("./src/config/database");
const { notFound, errorHandler } = require("./src/middleware/error.middleware");

const app = express();
const port = Number(process.env.PORT || 5000);
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin))
        return callback(null, true);
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(
  express.json({
    limit: "2mb",
    verify: (req, _res, buffer) => {
      req.rawBody = buffer.toString("utf8");
    },
  }),
);
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 2000,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
);

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    maxAge: process.env.NODE_ENV === "production" ? "7d" : 0,
    fallthrough: true,
  }),
);

app.get(["/api/health", "/health"], async (_req, res) => {
  try {
    await queryOne("SELECT 1 AS ok");
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ ok: false });
  }
});

app.use("/api/auth", require("./src/routes/auth.routes"));
app.use("/api/products", require("./src/routes/product.routes"));
app.use("/api/categories", require("./src/routes/category.routes"));
app.use("/api/cart", require("./src/routes/cart.routes"));
app.use("/api/wishlist", require("./src/routes/wishlist.routes"));
app.use("/api/orders", require("./src/routes/order.routes"));
app.use("/api/shipping", require("./src/routes/shipping.routes"));
app.use("/api/payments", require("./src/routes/payment.routes"));
app.use("/api/coupons", require("./src/routes/coupon.routes"));
app.use("/api/contact", require("./src/routes/contact.routes"));
app.use("/api/bulk-enquiry", require("./src/routes/bulk.routes"));
app.use("/api/customers", require("./src/routes/customer.routes"));
app.use("/api/admin", require("./src/routes/admin.routes"));
app.use("/api/webhooks", require("./src/routes/webhook.routes"));

const { requireAuth } = require("./src/middleware/auth.middleware");
const authController = require("./src/controllers/auth.controller");
const customerController = require("./src/controllers/customer.controller");
app.get("/api/profile", requireAuth, authController.getProfile);
app.patch("/api/profile", requireAuth, authController.updateProfile);
app.get("/api/addresses", requireAuth, customerController.listAddresses);
app.post("/api/addresses", requireAuth, customerController.createAddress);
app.delete("/api/addresses", requireAuth, customerController.deleteAddress);
app.get(
  "/api/settings",
  require("./src/controllers/contact.controller").getPublicSettings,
);
app.post(
  "/api/reviews",
  requireAuth,
  require("./src/controllers/contact.controller").createReview,
);
app.post(
  "/api/upload",
  requireAuth,
  require("./src/middleware/admin.middleware").requireAdmin,
  require("./src/middleware/upload.middleware").upload.single("image"),
  require("./src/controllers/product.controller").uploadImage,
);

app.use(notFound);
app.use(errorHandler);

async function bootstrap() {
  try {
    let needsSchema = false;
    try {
      await queryOne("SELECT 1 FROM users LIMIT 1");
    } catch (error) {
      if (["ER_NO_SUCH_TABLE", "ER_BAD_DB_ERROR"].includes(error.code))
        needsSchema = true;
      else throw error;
    }
    if (needsSchema && process.env.AUTO_INIT_DB !== "false") {
      await initDatabase();
    }
    if (process.env.AUTO_SEED !== "false") {
      const { runSeed } = require("./seed");
      await runSeed();
    }
  } catch (error) {
    console.error("Backend bootstrap warning:", error.message);
  }
  const { startShipmentSync } = require("./src/jobs/shipment-sync.job");
  startShipmentSync();
  app.listen(port, () => {
    console.log(`Makhana API running at http://localhost:${port}/api`);
  });
}

bootstrap();

module.exports = app;
