/**
 * Global error handling middleware for Express.
 *
 * Catches errors forwarded via next(err) from any route or middleware.
 *
 * Error response shapes:
 *   400 - Bad request / business logic  → { message: "..." }
 *   401 - Missing/expired JWT           → { message: "Unauthorized" }
 *   404 - Document not found            → { message: "Not found" }
 *   422 - Validation failure            → { message: "Validation failed", errors: { field: "msg" } }
 *   500 - Unhandled exception           → { message: "Internal server error" }
 *   502 - Cloudinary failure            → { message: "Media upload failed" }
 */
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  const status = err.statusCode || 500;
  const message = status === 500 ? 'Internal server error' : err.message;
  res.status(status).json({ message, ...(err.errors && { errors: err.errors }) });
};

module.exports = errorHandler;
