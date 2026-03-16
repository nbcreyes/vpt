// src\routes\dashboard.js
import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as ctrl from "../controllers/dashboardController.js";

const router = Router();
router.get("/stats", protect, ctrl.getStats);

export default router;