import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import * as ctrl from "../controllers/authController.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().notEmpty().withMessage("Organisation name is required"),
    body("slug")
      .trim()
      .notEmpty()
      .matches(/^[a-z0-9-]+$/)
      .withMessage("Slug must be lowercase letters, numbers and hyphens only"),
    body("email").isEmail().normalizeEmail().withMessage("Must be a valid email"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],
  validate,
  ctrl.register
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().normalizeEmail().withMessage("Must be a valid email"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  ctrl.login
);

router.post("/refresh", ctrl.refresh);
router.post("/logout", ctrl.logout);

router.post(
  "/invite",
  protect,
  requireRole("admin"),
  [
    body("email").isEmail().normalizeEmail().withMessage("Must be a valid email"),
    body("role")
      .optional()
      .isIn(["admin", "manager", "viewer"])
      .withMessage("Invalid role"),
  ],
  validate,
  ctrl.invite
);

router.post(
  "/accept-invite",
  [
    body("token").notEmpty().withMessage("Invite token is required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],
  validate,
  ctrl.acceptInvite
);

router.get("/me", protect, ctrl.me);

export default router;