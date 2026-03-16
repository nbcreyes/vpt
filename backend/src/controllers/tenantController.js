import { Tenant } from "../models/Tenant.js";
import { StorageService } from "../services/StorageService.js";
import { CacheService } from "../services/CacheService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

export const getTenant = asyncHandler(async (req, res) => {
  res.json(req.tenant);
});

export const updateTenant = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findById(req.tenant._id);
  if (!tenant) throw new AppError("Tenant not found", 404);

  const allowed = ["name", "settings"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === "settings") {
        Object.assign(tenant.settings, req.body.settings);
      } else {
        tenant[field] = req.body[field];
      }
    }
  });

  await tenant.save();
  await CacheService.bustTenant(tenant.slug);

  res.json(tenant);
});

export const uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("No file provided", 400);

  const tenant = await Tenant.findById(req.tenant._id);
  if (!tenant) throw new AppError("Tenant not found", 404);

  // Delete old logo if one exists
  if (tenant.settings.logoPublicId) {
    await StorageService.delete(tenant.settings.logoPublicId);
  }

  const result = await StorageService.upload(
    req.file.buffer,
    req.file.mimetype,
    req.file.originalname,
    { tenantId: req.tenant._id, type: "logos" }
  );

  tenant.settings.logoPublicId = result.cloudinaryPublicId;
  tenant.settings.logoUrl = result.url;
  await tenant.save();
  await CacheService.bustTenant(tenant.slug);

  res.json({ logoUrl: result.url });
});