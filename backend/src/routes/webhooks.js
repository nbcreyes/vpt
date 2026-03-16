// src\routes\webhooks.js
import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";
import { protect, requireRole } from "../middleware/auth.js";
import * as ctrl from "../controllers/webhookController.js";

const router = Router();

router.get("/endpoints", protect, ctrl.listEndpoints);
router.post(
  "/endpoints",
  protect,
  requireRole("admin"),
  [
    body("url").isURL().withMessage("Must be a valid URL"),
    body("events").isArray({ min: 1 }).withMessage("At least one event is required"),
  ],
  validate,
  ctrl.createEndpoint
);
router.put("/endpoints/:id", protect, requireRole("admin"), ctrl.updateEndpoint);
router.delete("/endpoints/:id", protect, requireRole("admin"), ctrl.deleteEndpoint);
router.get("/deliveries", protect, ctrl.listDeliveries);

export default router;