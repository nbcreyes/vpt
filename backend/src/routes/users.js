// src\routes\users.js
import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";
import { protect, requireRole } from "../middleware/auth.js";
import * as ctrl from "../controllers/userController.js";

const router = Router();

router.get("/", protect, requireRole("admin"), ctrl.listUsers);
router.put(
  "/:id/role",
  protect,
  requireRole("admin"),
  [body("role").isIn(["admin", "manager", "viewer"]).withMessage("Invalid role")],
  validate,
  ctrl.updateUserRole
);
router.delete("/:id", protect, requireRole("admin"), ctrl.deleteUser);

export default router;