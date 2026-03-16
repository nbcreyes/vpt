import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { v4 as uuidv4 } from "uuid";

import { env } from "./config/env.js";
import { asyncLocalStorage } from "./utils/logger.js";
import { logger } from "./utils/logger.js";

import { resolveTenant } from "./middleware/tenant.js";
import { globalLimiter } from "./middleware/rateLimiter.js";
import { csrfProtect } from "./middleware/csrf.js";
import { auditLogger } from "./middleware/auditLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";

import authRoutes from "./routes/auth.js";
import vendorRoutes from "./routes/vendors.js";
import orderRoutes from "./routes/orders.js";
import paymentRoutes from "./routes/payments.js";
import webhookRoutes from "./routes/webhooks.js";
import keyRoutes from "./routes/keys.js";
import tenantRoutes from "./routes/tenant.js";
import userRoutes from "./routes/users.js";
import dashboardRoutes from "./routes/dashboard.js";
import auditRoutes from "./routes/audit.js";

const app = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://www.paypal.com", "https://www.paypalobjects.com"],
        frameSrc: ["'self'", "https://www.paypal.com"],
        connectSrc: ["'self'", "https://www.paypal.com", "https://api.paypal.com"],
        imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
        styleSrc: ["'self'", "'unsafe-inline'"],
      },
    },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
    frameguard: { action: "deny" },
    noSniff: true,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    permittedCrossDomainPolicies: { permittedPolicies: "none" },
  })
);

// ── CORS ──────────────────────────────────────────────────────────────────────
const CORS_ORIGIN_REGEX = new RegExp(
  `^https?:\\/\\/([a-z0-9-]+\\.)?${env.APP_DOMAIN.replace(".", "\\.")}(:\\d+)?$`
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      // Allow localhost on any port in development
      if (
        origin.includes("localhost") ||
        origin.includes("127.0.0.1")
      ) {
        return callback(null, true);
      }
      const CORS_ORIGIN_REGEX = new RegExp(
        `^https?:\\/\\/([a-z0-9-]+\\.)?${env.APP_DOMAIN.replace(".", "\\.")}(:\\d+)?$`
      );
      if (CORS_ORIGIN_REGEX.test(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-CSRF-Token",
      "X-Tenant-Slug",
    ],
  })
);

// ── Request ID — injected into every log line via AsyncLocalStorage ───────────
app.use((req, res, next) => {
  const requestId = uuidv4();
  res.setHeader("X-Request-Id", requestId);
  asyncLocalStorage.run({ requestId }, next);
});

// ── Request logging ───────────────────────────────────────────────────────────
app.use(
  morgan("combined", {
    stream: { write: (msg) => logger.http(msg.trim()) },
    skip: (req) => req.path === "/health",
  })
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser(env.COOKIE_SECRET));

// ── Global rate limiter ───────────────────────────────────────────────────────
app.use(globalLimiter);

// ── Health check — no tenant/auth required ────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", ts: new Date().toISOString() });
});

// ── Tenant resolution — all /api routes require a resolved tenant ─────────────
app.use("/api", (req, res, next) => {
  if (req.path === "/auth/register") return next();
  resolveTenant(req, res, next);
});

// ── CSRF protection — all state-mutating /api routes ─────────────────────────
app.use("/api", csrfProtect);

// ── Audit logging middleware ──────────────────────────────────────────────────
app.use("/api", auditLogger);

// ── API routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/keys", keyRoutes);
app.use("/api/tenant", tenantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/audit", auditRoutes);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ── Global error handler — must be last ──────────────────────────────────────
app.use(errorHandler);

export default app;