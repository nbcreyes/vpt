// src\routes\tenant.js
import { Router } from "express";
import multer from "multer";
import { protect, requireRole } from "../middleware/auth.js";
import { uploadLimiter } from "../middleware/rateLimiter.js";
import * as ctrl from "../controllers/tenantController.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.get("/me", protect, ctrl.getTenant);
router.put("/me", protect, requireRole("admin"), ctrl.updateTenant);
router.post("/logo", protect, requireRole("admin"), uploadLimiter, upload.single("file"), ctrl.uploadLogo);

export default router;