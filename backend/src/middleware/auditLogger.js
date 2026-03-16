import { AuditLog } from "../models/AuditLog.js";
import { logger } from "../utils/logger.js";

export function auditLogger(req, res, next) {
  const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
  if (!MUTATING.has(req.method)) return next();

  res.on("finish", async () => {
    if (res.statusCode < 200 || res.statusCode >= 300) return;
    if (!req.user || !req.tenant) return;

    const resource =
      req.auditResource ?? deriveResource(req.path);

    if (!resource) return;

    try {
      await AuditLog.create({
        tenantId: req.tenant._id ?? req.tenant.id,
        userId: req.user._id,
        action: req.method.toLowerCase(),
        resource,
        resourceId: req.auditResourceId ?? null,
        before: req.auditBefore ?? null,
        after: req.auditAfter ?? null,
        ip: req.ip,
        userAgent: req.headers["user-agent"] ?? "",
      });
    } catch (err) {
      logger.error({ msg: "Audit log write failed", error: err.message });
    }
  });

  next();
}

function deriveResource(path) {
  const parts = path.replace(/^\/api\//, "").split("/");
  const resource = parts[0];
  return resource && resource.length > 0 ? resource : "system";
}