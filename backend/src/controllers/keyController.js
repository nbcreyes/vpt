import crypto from "crypto";
import { ApiKey } from "../models/ApiKey.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

export const listKeys = asyncHandler(async (req, res) => {
  const keys = await ApiKey.find({ tenantId: req.tenant._id, isActive: true });
  res.json(keys);
});

export const createKey = asyncHandler(async (req, res) => {
  const rawKey = `vpt_${crypto.randomBytes(32).toString("hex")}`;
  const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");
  const prefix = rawKey.slice(0, 12);

  const apiKey = await ApiKey.create({
    tenantId: req.tenant._id,
    userId: req.user._id,
    keyHash,
    prefix,
    name: req.body.name,
    scopes: req.body.scopes ?? [],
    expiresAt: req.body.expiresAt ?? null,
  });

  // Return the raw key ONCE — it is never stored and cannot be retrieved again
  res.status(201).json({
    id: apiKey._id,
    name: apiKey.name,
    prefix,
    scopes: apiKey.scopes,
    expiresAt: apiKey.expiresAt,
    rawKey,
    warning: "Copy this key now — it will not be shown again",
  });
});

export const deleteKey = asyncHandler(async (req, res) => {
  const key = await ApiKey.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!key) throw new AppError("API key not found", 404);

  key.isActive = false;
  await key.save();

  res.json({ message: "API key revoked successfully" });
});