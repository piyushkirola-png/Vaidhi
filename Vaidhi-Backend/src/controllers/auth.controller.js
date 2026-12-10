const bcrypt = require("bcrypt");
const { query, queryOne } = require("../config/database");
const { ApiError, success, asyncHandler } = require("../utils/response");
const { validate, schemas } = require("../utils/validators");
const { setAuthCookie, clearAuthCookie } = require("../utils/auth-token");
const { publicUser, addressRow } = require("../utils/serializers");

const register = [
  validate(schemas.register),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const email = input.email.toLowerCase();
    const existing = await queryOne(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email],
    );
    if (existing)
      throw new ApiError("An account with this email already exists", 409);
    const passwordHash = await bcrypt.hash(input.password, 12);
    const result = await query(
      "INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, 'customer', ?)",
      [input.name, email, passwordHash, input.phone || null],
    );
    const user = await queryOne("SELECT * FROM users WHERE id = ?", [
      result.insertId,
    ]);
    setAuthCookie(res, user);
    return success(res, { user: publicUser(user) }, 201);
  }),
];

const login = [
  validate(schemas.login),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const user = await queryOne("SELECT * FROM users WHERE email = ? LIMIT 1", [
      input.email.toLowerCase(),
    ]);
    if (!user || !(await bcrypt.compare(input.password, user.password_hash))) {
      throw new ApiError("Invalid email or password", 401);
    }
    if (!user.is_active) {
      throw new ApiError(
        "Your account has been deactivated. Please contact support.",
        403,
      );
    }
    setAuthCookie(res, user);
    return success(res, { user: publicUser(user) });
  }),
];

const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return success(res, { loggedOut: true });
});

const session = asyncHandler(async (req, res) => {
  return success(res, { user: req.user ? publicUser(req.user) : null });
});

const getProfile = asyncHandler(async (req, res) => {
  const addresses = await query(
    "SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at",
    [req.user.id],
  );
  return success(res, {
    user: publicUser(req.user),
    addresses: addresses.map(addressRow),
  });
});

const updateProfile = [
  validate(schemas.profile),
  asyncHandler(async (req, res) => {
    const input = req.validated;
    const updates = [];
    const values = [];
    if (input.name) {
      updates.push("name = ?");
      values.push(input.name);
    }
    if (input.phone !== undefined) {
      updates.push("phone = ?");
      values.push(input.phone || null);
    }
    if (input.newPassword) {
      if (!input.currentPassword) {
        throw new ApiError("Enter your current password to set a new one", 400);
      }
      const valid = await bcrypt.compare(
        input.currentPassword,
        req.user.password_hash,
      );
      if (!valid) throw new ApiError("Current password is incorrect", 400);
      updates.push("password_hash = ?");
      values.push(await bcrypt.hash(input.newPassword, 12));
    }
    if (updates.length) {
      values.push(req.user.id);
      await query(
        `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
        values,
      );
    }
    const user = await queryOne("SELECT * FROM users WHERE id = ?", [
      req.user.id,
    ]);
    return success(res, { user: publicUser(user) });
  }),
];

module.exports = {
  register,
  login,
  logout,
  session,
  getProfile,
  updateProfile,
};
