import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis } from "../config/redis.js";
import { env } from "../config/env.js";

function makeStore(prefix) {
  return new RedisStore({
    sendCommand: (...args) => redis.call(...args),
    prefix: `rl:${prefix}:`,
  });
}

// 300 requests per 15 minutes per IP — applied globally
export const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  store: makeStore("global"),
  message: { error: "Too many requests, please try again later" },
});

// 10 requests per 15 minutes per IP — auth endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  store: makeStore("auth"),
  message: { error: "Too many authentication attempts, please try again later" },
});

// 20 uploads per hour per user — falls back to IP if not authenticated yet
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    req.user?._id?.toString() ?? ipKeyGenerator(req),
  store: makeStore("upload"),
  message: { error: "Upload limit reached, please try again in an hour" },
});

// 30 payment requests per hour per tenant — falls back to IP
export const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    req.tenant?._id?.toString() ?? ipKeyGenerator(req),
  store: makeStore("payment"),
  message: { error: "Payment request limit reached, please try again later" },
});

// 60 requests per minute per API key — falls back to IP
export const apiKeyLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    req.apiKey?._id?.toString() ?? ipKeyGenerator(req),
  store: makeStore("apikey"),
  message: { error: "API key rate limit exceeded" },
});