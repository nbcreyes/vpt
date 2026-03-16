import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

export function errorHandler(err, req, res, next) {
  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] ?? "field";
    return res.status(409).json({
      error: `${field} already exists`,
      fields: [{ field, message: `This ${field} is already taken` }],
    });
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const fields = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(422).json({ error: "Validation failed", fields });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({ error: "Invalid token" });
  }
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({ error: "Token expired" });
  }

  // Our own operational errors — safe to expose message
  if (err instanceof AppError && err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.fields && { fields: err.fields }),
    });
  }

  // Unknown / programmer errors — never expose internals
  logger.error({
    msg: "Unhandled error",
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  return res.status(500).json({ error: "Something went wrong" });
}