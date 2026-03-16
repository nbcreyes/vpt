import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
}

/**
 * Protects routes — requires a valid access JWT.
 * Attaches req.user (full User document) and req.tenantId.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const publicKey = env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n");
  const payload = jwt.verify(token, publicKey, { algorithms: ["RS256"] });

  // Ensure the token belongs to the current tenant
  if (req.tenant && payload.tenantId !== req.tenant._id.toString()) {
    throw new AppError("Token does not belong to this tenant", 401);
  }

  const user = await User.findOne({
    _id: payload.sub,
    tenantId: payload.tenantId,
    isActive: true,
  });

  if (!user) {
    throw new AppError("User no longer exists or is inactive", 401);
  }

  req.user = user;
  req.tenantId = user.tenantId;
  next();
});

/**
 * Same as protect but does not throw if no token is present.
 * Useful for routes that behave differently when authenticated.
 */
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const publicKey = env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n");
    const payload = jwt.verify(token, publicKey, { algorithms: ["RS256"] });
    const user = await User.findOne({
      _id: payload.sub,
      tenantId: payload.tenantId,
      isActive: true,
    });
    if (user) {
      req.user = user;
      req.tenantId = user.tenantId;
    }
  } catch {
    // Invalid token — treat as unauthenticated, continue
  }
  next();
});

/**
 * Role-based access control middleware factory.
 * Usage: requireRole("admin") or requireRole("admin", "manager")
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `This action requires one of these roles: ${roles.join(", ")}`,
          403
        )
      );
    }
    next();
  };
}