import crypto from "crypto";
import { AppError } from "../utils/AppError.js";

const CSRF_COOKIE = "csrf_token";
const CSRF_HEADER = "x-csrf-token";
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Generates a CSRF token and sets it as a cookie.
 * Call this after login / register to arm the client.
 */
export function setCsrfToken(res) {
  const token = crypto.randomBytes(32).toString("hex");
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false, // Must be readable by JS so it can be sent as header
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  return token;
}

/**
 * Middleware — validates CSRF token on all state-mutating requests.
 * Skip safe methods (GET, HEAD, OPTIONS).
 * Skip PayPal webhook endpoint (signed separately by PayPal).
 */
export function csrfProtect(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const CSRF_SKIP = new Set([
    "/api/payments/paypal-webhook",
    "/auth/register",
    "/auth/login",
    "/auth/refresh",
    "/auth/accept-invite",
  ]);
  if (CSRF_SKIP.has(req.path)) return next();

  const cookieToken = req.cookies[CSRF_COOKIE];
  const headerToken = req.headers[CSRF_HEADER];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new AppError("Invalid CSRF token", 403));
  }

  next();
}
