import { WebhookEndpoint } from "../models/WebhookEndpoint.js";
import { WebhookDelivery } from "../models/WebhookDelivery.js";
import { CacheService } from "../services/CacheService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import crypto from "crypto";

export const listEndpoints = asyncHandler(async (req, res) => {
  const endpoints = await WebhookEndpoint.find({ tenantId: req.tenant._id });
  res.json(endpoints);
});

export const createEndpoint = asyncHandler(async (req, res) => {
  const endpoint = await WebhookEndpoint.create({
    ...req.body,
    tenantId: req.tenant._id,
    secret: crypto.randomBytes(24).toString("hex"),
  });
  await CacheService.del(`webhooks:${req.tenant._id}`);
  res.status(201).json(endpoint);
});

export const updateEndpoint = asyncHandler(async (req, res) => {
  const endpoint = await WebhookEndpoint.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!endpoint) throw new AppError("Endpoint not found", 404);

  Object.assign(endpoint, req.body);
  await endpoint.save();
  await CacheService.del(`webhooks:${req.tenant._id}`);
  res.json(endpoint);
});

export const deleteEndpoint = asyncHandler(async (req, res) => {
  const endpoint = await WebhookEndpoint.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!endpoint) throw new AppError("Endpoint not found", 404);

  await endpoint.deleteOne();
  await CacheService.del(`webhooks:${req.tenant._id}`);
  res.json({ message: "Endpoint deleted successfully" });
});

export const listDeliveries = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [deliveries, total] = await Promise.all([
    WebhookDelivery.find({ tenantId: req.tenant._id })
      .populate("endpointId", "url")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    WebhookDelivery.countDocuments({ tenantId: req.tenant._id }),
  ]);

  res.json({ deliveries, total, page: Number(page), pages: Math.ceil(total / limit) });
});