// src\routes\audit.js
import { Router } from "express";
import { protect, requireRole } from "../middleware/auth.js";
import * as ctrl from "../controllers/auditController.js";

const router = Router();
router.get("/", protect, requireRole("admin"), ctrl.listAuditLogs);

export default router;