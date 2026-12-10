function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(error, _req, res, _next) {
  if (error?.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      error: "A record with this unique value already exists",
    });
  }
  if (error?.name === "MulterError") {
    return res.status(400).json({
      success: false,
      error:
        error.code === "LIMIT_FILE_SIZE"
          ? `Image must be smaller than ${process.env.MAX_UPLOAD_SIZE_MB || 5} MB`
          : error.message,
    });
  }
  const status = error.status || 500;
  if (status >= 500) console.error("API error:", error);
  return res.status(status).json({
    success: false,
    error:
      status >= 500 ? "Something went wrong. Please try again." : error.message,
    details: error.details || null,
  });
}

module.exports = { notFound, errorHandler };
