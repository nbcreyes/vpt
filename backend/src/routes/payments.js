import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import { paymentLimiter } from "../middleware/rateLimiter.js";
import * as ctrl from "../controllers/paymentController.js";

const router = Router();

router.get("/", protect, ctrl.listPayments);

router.post(
  "/create",
  protect,
  paymentLimiter,
  [body("purchaseOrderId").isMongoId().withMessage("Valid purchase order ID is required")],
  validate,
  ctrl.createPayPalOrder
);

router.post(
  "/capture",
  protect,
  paymentLimiter,
  [
    body("orderId").notEmpty().withMessage("PayPal order ID is required"),
    body("purchaseOrderId").isMongoId().withMessage("Valid purchase order ID is required"),
  ],
  validate,
  ctrl.capturePayPalOrder
);

// PayPal webhook — no auth, no CSRF (PayPal signs the payload itself)
router.post("/paypal-webhook", ctrl.paypalWebhook);

export default router;