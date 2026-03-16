import { Router } from "express";
import { body } from "express-validator";
import multer from "multer";
import { validate } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/auth.js";
import { uploadLimiter } from "../middleware/rateLimiter.js";
import * as ctrl from "../controllers/vendorController.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const vendorValidation = [
  body("name").trim().notEmpty().withMessage("Vendor name is required"),
  body("category")
    .isIn(["supplier", "contractor", "service", "logistics"])
    .withMessage("Invalid category"),
  body("email").optional().isEmail().withMessage("Must be a valid email"),
];

router.get("/", protect, ctrl.listVendors);
router.post("/", protect, requireRole("admin", "manager"), vendorValidation, validate, ctrl.createVendor);
router.get("/:id", protect, ctrl.getVendor);
router.put("/:id", protect, requireRole("admin", "manager"), vendorValidation, validate, ctrl.updateVendor);
router.delete("/:id", protect, requireRole("admin"), ctrl.deleteVendor);

router.post(
  "/:id/documents",
  protect,
  requireRole("admin", "manager"),
  uploadLimiter,
  upload.single("file"),
  ctrl.uploadDocument
);
router.delete("/:id/documents/:docId", protect, requireRole("admin", "manager"), ctrl.deleteDocument);

export default router;