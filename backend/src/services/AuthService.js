import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import { User } from "../models/User.js";
import { Tenant } from "../models/Tenant.js";
import { redis } from "../config/redis.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { CacheService } from "./CacheService.js";

const SALT_ROUNDS = 12;

export class AuthService {
  // ── Token helpers ───────────────────────────────────────────────────────────

  static #privateKey() {
    return env.JWT_PRIVATE_KEY.replace(/\\n/g, "\n");
  }

  static #publicKey() {
    return env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n");
  }

  static issueAccessToken(user) {
    return jwt.sign(
      { sub: user._id.toString(), tenantId: user.tenantId.toString(), role: user.role },
      AuthService.#privateKey(),
      { algorithm: "RS256", expiresIn: env.JWT_ACCESS_EXPIRES_IN }
    );
  }

  static async issueRefreshToken(user) {
    const jti = uuidv4();
    const token = jwt.sign(
      {
        sub: user._id.toString(),
        tenantId: user.tenantId.toString(),
        jti,
        version: user.refreshTokenVersion,
      },
      AuthService.#privateKey(),
      { algorithm: "RS256", expiresIn: env.JWT_REFRESH_EXPIRES_IN }
    );

    const ttlSeconds = 7 * 24 * 60 * 60;
    await redis.set(
      `refresh:${user._id}:${jti}`,
      "1",
      "EX",
      ttlSeconds
    );

    return { token, jti };
  }

  static async revokeRefreshToken(userId, jti) {
    await redis.del(`refresh:${userId}:${jti}`);
  }

  static async revokeAllRefreshTokens(userId) {
    await CacheService.invalidatePattern(`refresh:${userId}:*`);
  }

  // ── Auth operations ─────────────────────────────────────────────────────────

  static async register({ name, slug, email, password }) {
  const existingSlug = await Tenant.findOne({ slug });
  if (existingSlug) {
    throw new AppError("This organisation slug is already taken", 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Create tenant first
  const tenant = await Tenant.create({ name, slug });

  let user;
  try {
    user = await User.create({
      tenantId: tenant._id,
      email,
      passwordHash,
      role: "admin",
    });
  } catch (err) {
    // If user creation fails, clean up the tenant to avoid orphaned records
    await Tenant.findByIdAndDelete(tenant._id);
    throw err;
  }

  const accessToken = AuthService.issueAccessToken(user);
  const { token: refreshToken } = await AuthService.issueRefreshToken(user);

  return {
    user: AuthService.#sanitizeUser(user),
    tenant,
    accessToken,
    refreshToken,
  };
}

  static async login({ tenantId, email, password }) {
    const user = await User.findOne({ tenantId, email, isActive: true }).select(
      "+passwordHash"
    );

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError("Invalid email or password", 401);
    }

    await User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });

    const accessToken = AuthService.issueAccessToken(user);
    const { token: refreshToken } = await AuthService.issueRefreshToken(user);

    return { user: AuthService.#sanitizeUser(user), accessToken, refreshToken };
  }

  static async refresh(refreshToken) {
    const publicKey = AuthService.#publicKey();
    let payload;
    try {
      payload = jwt.verify(refreshToken, publicKey, { algorithms: ["RS256"] });
    } catch {
      throw new AppError("Invalid refresh token", 401);
    }

    const redisKey = `refresh:${payload.sub}:${payload.jti}`;
    const exists = await redis.get(redisKey);
    if (!exists) {
      throw new AppError("Refresh token has been revoked", 401);
    }

    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError("User not found or inactive", 401);
    }

    if (user.refreshTokenVersion !== payload.version) {
      throw new AppError("Session invalidated — please log in again", 401);
    }

    // Token rotation — delete old, issue new pair
    await AuthService.revokeRefreshToken(payload.sub, payload.jti);
    const accessToken = AuthService.issueAccessToken(user);
    const { token: newRefreshToken } = await AuthService.issueRefreshToken(user);

    return { accessToken, refreshToken: newRefreshToken };
  }

  static async logout(userId, jti) {
    await AuthService.revokeRefreshToken(userId, jti);
  }

  static async createInvite({ tenantId, email, role, invitedBy }) {
    const existing = await User.findOne({ tenantId, email });
    if (existing) {
      throw new AppError("A user with this email already exists in your organisation", 409);
    }

    const inviteToken = crypto.randomBytes(32).toString("hex");
    const inviteExpires = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48h

    const user = await User.create({
      tenantId,
      email,
      role: role ?? "viewer",
      inviteToken,
      inviteExpires,
      isActive: false,
    });

    return { user, inviteToken };
  }

  static async acceptInvite({ inviteToken, password }) {
    const user = await User.findOne({ inviteToken })
      .select("+inviteToken +inviteExpires");

    if (!user) {
      throw new AppError("Invalid invite token", 400);
    }
    if (user.inviteExpires < new Date()) {
      throw new AppError("Invite token has expired", 400);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    user.passwordHash = passwordHash;
    user.isActive = true;
    user.inviteToken = undefined;
    user.inviteExpires = undefined;
    await user.save();

    const accessToken = AuthService.issueAccessToken(user);
    const { token: refreshToken } = await AuthService.issueRefreshToken(user);

    return { user: AuthService.#sanitizeUser(user), accessToken, refreshToken };
  }

  static #sanitizeUser(user) {
    const obj = user.toObject ? user.toObject() : { ...user };
    delete obj.passwordHash;
    delete obj.inviteToken;
    delete obj.inviteExpires;
    return obj;
  }
}