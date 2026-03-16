import crypto from "crypto";
import { ApiKey } from "../models/ApiKey.js";
import { Tenant } from "../models/Tenant.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyApiKey = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer vpt_")) {
    throw new AppError("Valid API key required", 401);
  }

  const rawKey = authHeader.slice(7); // remove "Bearer "
  const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

  const apiKey = await ApiKey.findOne({ keyHash, isActive: true }).select(
    "+keyHash"
  );

  if (!apiKey) {
    throw new AppError("Invalid or revoked API key", 401);
  }

  if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
    throw new AppError("API key has expired", 401);
  }

  // Update lastUsedAt without blocking the request
  ApiKey.findByIdAndUpdate(apiKey._id, { lastUsedAt: new Date() }).exec();

  const tenant = await Tenant.findOne({
    _id: apiKey.tenantId,
    isActive: true,
  });

  if (!tenant) {
    throw new AppError("Tenant associated with this key is inactive", 401);
  }

  req.apiKey = apiKey;
  req.tenant = tenant.toObject();
  req.tenantId = tenant._id;
  next();
});