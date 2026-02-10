import express from "express";
import {
  entranceStats,
  missingItems,
  financialSummary,
  behaviorAnalytics,
  entrancePdf
} from "../controllers/reportController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";

const router = express.Router();

router.use(requireAuth, requireRole("ADMIN", "PREFECT"));

router.get("/entrance", entranceStats);
router.get("/missing-items", missingItems);
router.get("/financial-summary", financialSummary);
router.get("/behavior", behaviorAnalytics);
router.get("/entrance/pdf", entrancePdf);

export default router;
