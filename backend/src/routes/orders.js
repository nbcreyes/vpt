import { Router } from "express";
import { body } from "express-validator";
import multer from "multer";
import { validate } from "../middleware/validate.js";
import { protect, requireRole } from "../middleware/auth.js";
import { uploadLimiter } from "../middleware/rateLimiter.js";
import * as ctrl from "../controllers/orderController.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.get("/", protect, ctrl.listOrders);
router.post(
  "/",
  protect,
  requireRole("admin", "manager"),
  [
    body("vendorId").isMongoId().withMessage("Valid vendor ID is required"),
    body("lineItems").isArray({ min: 1 }).withMessage("At least one line item is required"),
    body("lineItems.*.description").notEmpty().withMessage("Line item description is required"),
    body("lineItems.*.quantity").isFloat({ min: 0 }).withMessage("Quantity must be a positive number"),
    body("lineItems.*.unitPrice").isFloat({ min: 0 }).withMessage("Unit price must be a positive number"),
  ],
  validate,
  ctrl.createOrder
);
router.get("/:id", protect, ctrl.getOrder);
router.put("/:id", protect, requireRole("admin", "manager"), ctrl.updateOrder);
router.delete("/:id", protect, requireRole("admin", "manager"), ctrl.deleteOrder);

router.post("/:id/submit", protect, ctrl.submitOrder);
router.post("/:id/approve", protect, requireRole("admin", "manager"), ctrl.approveOrder);
router.post(
  "/:id/reject",
  protect,
  requireRole("admin", "manager"),
  [body("reason").notEmpty().withMessage("Rejection reason is required")],
  validate,
  ctrl.rejectOrder
);

router.post(
  "/:id/invoices",
  protect,
  requireRole("admin", "manager"),
  uploadLimiter,
  upload.single("file"),
  ctrl.uploadInvoice
);
router.delete("/:id/invoices/:invoiceId", protect, requireRole("admin", "manager"), ctrl.deleteInvoice);

export default router;