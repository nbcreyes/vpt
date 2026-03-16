import { AuditLog } from "../models/AuditLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listAuditLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, resource, userId, action, from, to } = req.query;
  const tenantId = req.tenant._id;

  const filter = { tenantId };
  if (resource) filter.resource = resource;
  if (userId) filter.userId = userId;
  if (action) filter.action = action;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("userId", "email role")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    AuditLog.countDocuments(filter),
  ]);

  res.json({ logs, total, page: Number(page), pages: Math.ceil(total / limit) });
});