const jwt = require("jsonwebtoken");
const { queryOne } = require("../config/database");
const { ApiError, asyncHandler } = require("../utils/response");
const { readToken } = require("../utils/auth-token");

const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw new ApiError("Please sign in to continue", 401);
  let payload;
  try {
    payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "dev-only-change-this-secret",
    );
  } catch {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }
  const user = await queryOne("SELECT * FROM users WHERE id = ? LIMIT 1", [
    Number(payload.sub),
  ]);
  if (!user || !user.is_active) {
    throw new ApiError(
      "Your account is unavailable or has been deactivated",
      401,
    );
  }
  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "dev-only-change-this-secret",
    );
    const user = await queryOne("SELECT * FROM users WHERE id = ? LIMIT 1", [
      Number(payload.sub),
    ]);
    if (user && user.is_active) req.user = user;
  } catch {
    // Public routes can continue without a session.
  }
  next();
});

module.exports = { requireAuth, optionalAuth };
