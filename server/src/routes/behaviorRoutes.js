import express from "express";
import { z } from "zod";
import { listBehavior, createBehavior } from "../controllers/behaviorController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const createSchema = z.object({
  rating: z.number().min(1).max(5).optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional()
});

router.use(requireAuth);

router.get("/students/:studentId", listBehavior);
router.post(
  "/students/:studentId",
  requireRole("PREFECT", "ADMIN"),
  validate(createSchema),
  createBehavior
);

export default router;
