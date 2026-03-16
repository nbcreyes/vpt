import { Tenant } from "../models/Tenant.js";
import { CacheService } from "../services/CacheService.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { env } from "../config/env.js";

export const resolveTenant = asyncHandler(async (req, res, next) => {
  const host = req.hostname; // e.g. "acme.localhost" or "acme.yourdomain.com"
  const appDomain = env.APP_DOMAIN; // e.g. "localhost" or "yourdomain.com"

  // Strip the app domain to get the subdomain
  let slug = host.replace(`.${appDomain}`, "").toLowerCase().trim();

  // If there is no subdomain (request came from root domain), check header fallback
  // This lets Postman/curl pass X-Tenant-Slug for testing without subdomains
  if (!slug || slug === appDomain) {
    slug = req.headers["x-tenant-slug"];
  }

  if (!slug) {
    throw new AppError("Tenant could not be resolved from request", 404);
  }

  // Check cache first
  const cacheKey = `tenant:${slug}`;
  const cached = await CacheService.get(cacheKey);
  if (cached) {
    req.tenant = cached;
    return next();
  }

  const tenant = await Tenant.findOne({ slug, isActive: true });
  if (!tenant) {
    throw new AppError("Tenant not found", 404);
  }

  await CacheService.set(cacheKey, tenant.toObject(), 600);
  req.tenant = tenant.toObject();
  next();
});