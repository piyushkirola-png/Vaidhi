class ApiError extends Error {
  constructor(message, status = 400, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function success(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

function failure(res, message, status = 400, details = null) {
  return res.status(status).json({ success: false, error: message, details });
}

function asyncHandler(handler) {
  return (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);
}

module.exports = { ApiError, success, failure, asyncHandler };
