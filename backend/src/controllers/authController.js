import { AuthService } from "../services/AuthService.js";
import { AuditService } from "../services/AuditService.js";
import { EmailService } from "../services/EmailService.js";
import { CacheService } from "../services/CacheService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { setCsrfToken } from "../middleware/csrf.js";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

export const register = asyncHandler(async (req, res) => {
  const { name, slug, email, password } = req.body;
  const { user, tenant, accessToken, refreshToken } =
    await AuthService.register({ name, slug, email, password });

  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);
  setCsrfToken(res);

  res.status(201).json({ user, tenant, accessToken });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await AuthService.login({
    tenantId: req.tenant._id,
    email,
    password,
  });

  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);
  setCsrfToken(res);

  await AuditService.write({
    tenantId: req.tenant._id,
    userId: user._id,
    action: "login",
    resource: "user",
    resourceId: user._id.toString(),
    req,
  });

  res.json({ user, tenant: req.tenant, accessToken });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError("Refresh token not found", 401);

  const { accessToken, refreshToken } = await AuthService.refresh(token);

  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);
  res.json({ accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (token) {
    try {
      const publicKey = env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n");
      const payload = jwt.verify(token, publicKey, { algorithms: ["RS256"] });
      await AuthService.logout(payload.sub, payload.jti);

      await AuditService.write({
        tenantId: req.tenant?._id,
        userId: payload.sub,
        action: "logout",
        resource: "user",
        resourceId: payload.sub,
        req,
      });
    } catch {
      // Token already invalid — clear cookie anyway
    }
  }

  res.clearCookie("refreshToken", { path: "/" });
  res.json({ message: "Logged out successfully" });
});

export const invite = asyncHandler(async (req, res) => {
  const { email, role } = req.body;
  const { user, inviteToken } = await AuthService.createInvite({
    tenantId: req.tenant._id,
    email,
    role,
    invitedBy: req.user._id,
  });

  await EmailService.sendInvite({
    to: email,
    inviteToken,
    tenantName: req.tenant.name,
    invitedByName: req.user.email,
  });

  res.status(201).json({
    message: "Invite sent successfully",
    userId: user._id,
  });
});

export const acceptInvite = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const { user, accessToken, refreshToken } = await AuthService.acceptInvite({
    inviteToken: token,
    password,
  });

  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);
  setCsrfToken(res);

  res.json({ user, accessToken });
});

export const me = asyncHandler(async (req, res) => {
  const cacheKey = `user:${req.user._id}`;
  const cached = await CacheService.get(cacheKey);
  if (cached) return res.json({ user: cached, tenant: req.tenant });

  await CacheService.set(cacheKey, req.user, 300);
  res.json({ user: req.user, tenant: req.tenant });
});