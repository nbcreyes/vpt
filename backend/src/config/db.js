import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

export async function connectDB() {
  mongoose.set("autoIndex", env.NODE_ENV !== "production");

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      logger.info("MongoDB connected successfully");
      return;
    } catch (err) {
      logger.error({
        msg: "MongoDB connection failed",
        attempt,
        error: err.message,
      });
      if (attempt === MAX_RETRIES) {
        logger.error("Max MongoDB retries reached — exiting process");
        process.exit(1);
      }
      await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
    }
  }
}

export async function disconnectDB() {
  await mongoose.connection.close();
  logger.info("MongoDB disconnected");
}