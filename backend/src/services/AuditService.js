import { AuditLog } from "../models/AuditLog.js";
import { logger } from "../utils/logger.js";

export class AuditService {
  /**
   * Directly writes an audit log entry.
   * Use this for sensitive actions (login, logout, password change)
   * where you need precise control over what gets logged.
   *
   * For normal CRUD, the auditLogger middleware handles this automatically.
   */
  static async write({
    tenantId,
    userId,
    action,
    resource,
    resourceId = null,
    before = null,
    after = null,
    req = null,
  }) {
    try {
      await AuditLog.create({
        tenantId,
        userId,
        action,
        resource,
        resourceId,
        before,
        after,
        ip: req?.ip ?? null,
        userAgent: req?.headers?.["user-agent"] ?? null,
      });
    } catch (err) {
      logger.error({ msg: "AuditService.write failed", error: err.message });
    }
  }
}