import { redis } from "../config/redis.js";

/**
 * Generates a unique, sequential PO number per tenant per year.
 * Uses Redis INCR which is atomic — safe under concurrent load.
 * Format: PO-2025-00001, PO-2025-00002, etc.
 */
export async function generatePoNumber(tenantId) {
  const year = new Date().getFullYear();
  const key = `po:seq:${tenantId}:${year}`;
  const seq = await redis.incr(key);

  // Expire key on Jan 31 of next year (buffer for late orders)
  const expiry = Math.floor(new Date(year + 1, 0, 31).getTime() / 1000);
  await redis.expireat(key, expiry);

  return `PO-${year}-${String(seq).padStart(5, "0")}`;
}