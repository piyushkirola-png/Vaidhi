const { ApiError, asyncHandler } = require("../utils/response");

const requireAdmin = asyncHandler(async (req, _res, next) => {
  if (!req.user) throw new ApiError("Please sign in to continue", 401);
  if (req.user.role !== "admin")
    throw new ApiError("Administrator access required", 403);
  next();
});

module.exports = { requireAdmin };
