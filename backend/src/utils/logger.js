import winston from "winston";
import { AsyncLocalStorage } from "async_hooks";
import { env } from "../config/env.js";

export const asyncLocalStorage = new AsyncLocalStorage();

const requestIdFormat = winston.format((info) => {
  const store = asyncLocalStorage.getStore();
  if (store?.requestId) info.requestId = store.requestId;
  return info;
});

const { combine, timestamp, json, colorize, printf } = winston.format;

const devFormat = printf(({ level, message, timestamp, requestId, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
  const reqStr = requestId ? ` [${requestId}]` : "";
  const msg = typeof message === "object" ? JSON.stringify(message) : message;
  return `${timestamp}${reqStr} ${level}: ${msg}${metaStr}`;
});

export const logger = winston.createLogger({
  level: env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(
    requestIdFormat(),
    timestamp(),
    env.NODE_ENV === "production" ? json() : combine(colorize(), devFormat)
  ),
  transports: [new winston.transports.Console()],
});