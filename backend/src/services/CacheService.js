import { redis } from "../config/redis.js";
import { logger } from "../utils/logger.js";

export class CacheService {
  static async get(key) {
    try {
      const value = await redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (err) {
      logger.error({ msg: "Cache GET failed", key, error: err.message });
      return null;
    }
  }

  static async set(key, value, ttlSeconds = 300) {
    try {
      await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
    } catch (err) {
      logger.error({ msg: "Cache SET failed", key, error: err.message });
    }
  }

  static async del(key) {
    try {
      await redis.del(key);
    } catch (err) {
      logger.error({ msg: "Cache DEL failed", key, error: err.message });
    }
  }

  /**
   * Deletes all keys matching a pattern using SCAN + DEL.
   * Never uses KEYS in production — SCAN is non-blocking.
   * Example: invalidatePattern("vendors:tenant123:*")
   */
  static async invalidatePattern(pattern) {
    try {
      let cursor = "0";
      const keysToDelete = [];

      do {
        const [nextCursor, keys] = await redis.scan(
          cursor,
          "MATCH",
          pattern,
          "COUNT",
          100
        );
        cursor = nextCursor;
        keysToDelete.push(...keys);
      } while (cursor !== "0");

      if (keysToDelete.length > 0) {
        await redis.del(...keysToDelete);
        logger.debug({
          msg: "Cache invalidated",
          pattern,
          count: keysToDelete.length,
        });
      }
    } catch (err) {
      logger.error({
        msg: "Cache invalidatePattern failed",
        pattern,
        error: err.message,
      });
    }
  }

  // Convenience invalidation helpers used by controllers
  static async bustTenant(slug) {
    await CacheService.del(`tenant:${slug}`);
  }

  static async bustVendors(tenantId) {
    await CacheService.invalidatePattern(`vendors:${tenantId}:*`);
    await CacheService.invalidatePattern(`stats:${tenantId}`);
  }

  static async bustVendor(tenantId, vendorId) {
    await CacheService.del(`vendor:${vendorId}`);
    await CacheService.bustVendors(tenantId);
  }

  static async bustOrders(tenantId) {
    await CacheService.invalidatePattern(`orders:${tenantId}:*`);
    await CacheService.invalidatePattern(`stats:${tenantId}`);
  }

  static async bustOrder(tenantId, orderId) {
    await CacheService.del(`order:${orderId}`);
    await CacheService.bustOrders(tenantId);
  }

  static async bustStats(tenantId) {
    await CacheService.del(`stats:${tenantId}`);
  }
}