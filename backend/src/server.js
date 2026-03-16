import "dotenv/config";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import jwt from "jsonwebtoken";

import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { connectRedis, pubClient, subClient } from "./config/redis.js";
import { setIO } from "./config/socket.js";
import { startWebhookWorker } from "./workers/webhookWorker.js";
import mongoose from "mongoose";

// ── Import all models so Mongoose registers them at startup ──────────────────
import "./models/Tenant.js";
import "./models/User.js";
import "./models/Vendor.js";
import "./models/PurchaseOrder.js";
import "./models/Payment.js";
import "./models/ApiKey.js";
import "./models/WebhookEndpoint.js";
import "./models/WebhookDelivery.js";
import "./models/AuditLog.js";

async function bootstrap() {
  // 1. Validate env vars — envalid crashes here if anything is missing
  logger.info({ msg: "Environment validated", nodeEnv: env.NODE_ENV });

  // 2. Connect to infrastructure
  await connectRedis();
  await connectDB();

  // 3. Create HTTP server
  const httpServer = http.createServer(app);

  // 4. Attach Socket.io with Redis adapter for horizontal scaling
  const io = new SocketIOServer(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});

  io.adapter(createAdapter(pubClient, subClient));
  setIO(io);

  // 5. Socket.io authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));

    try {
      const publicKey = env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n");
      const payload = jwt.verify(token, publicKey, { algorithms: ["RS256"] });
      socket.data.user = payload;
      socket.data.tenantId = payload.tenantId;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  // 6. Socket.io connection handler
  io.on("connection", (socket) => {
    const tenantId = socket.data.tenantId;
    socket.join(`tenant:${tenantId}`);

    logger.debug({
      msg: "Socket connected",
      socketId: socket.id,
      tenantId,
    });

    socket.on("disconnect", (reason) => {
      logger.debug({
        msg: "Socket disconnected",
        socketId: socket.id,
        tenantId,
        reason,
      });
    });
  });

  // 7. Start BullMQ webhook worker
  startWebhookWorker();

  // 8. Start HTTP server
  httpServer.listen(env.PORT, () => {
    logger.info({
      msg: "Server started",
      port: env.PORT,
      env: env.NODE_ENV,
    });
  });

  // 9. Graceful shutdown handler
  async function shutdown(signal) {
    logger.info({ msg: `${signal} received — shutting down gracefully` });

    httpServer.close(async () => {
      try {
        await disconnectDB();
        logger.info("Shutdown complete");
        process.exit(0);
      } catch (err) {
        logger.error({ msg: "Error during shutdown", error: err.message });
        process.exit(1);
      }
    });

    // Force exit after 15 seconds if graceful shutdown stalls
    setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 15_000);
  }

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  process.on("unhandledRejection", (reason) => {
    logger.error({ msg: "Unhandled promise rejection", reason });
  });

  process.on("uncaughtException", (err) => {
    logger.error({ msg: "Uncaught exception", error: err.message, stack: err.stack });
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});