// src\routes\keys.js
import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";
import { protect, requireRole } from "../middleware/auth.js";
import * as ctrl from "../controllers/keyController.js";

const router = Router();

router.get("/", protect, ctrl.listKeys);
router.post(
  "/",
  protect,
  requireRole("admin"),
  [body("name").trim().notEmpty().withMessage("Key name is required")],
  validate,
  ctrl.createKey
);
router.delete("/:id", protect, requireRole("admin"), ctrl.deleteKey);

export default router;