import express from "express";
import { z } from "zod";
import {
  listItems,
  createItem,
  updateItem,
  getStudentChecklist,
  updateStudentChecklistItem
} from "../controllers/checklistController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const itemSchema = z.object({
  name: z.string().min(2),
  category: z.string().optional(),
  required: z.boolean().optional(),
  active: z.boolean().optional()
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  category: z.string().optional(),
  required: z.boolean().optional(),
  active: z.boolean().optional()
});

const studentItemSchema = z.object({
  status: z.enum(["SUBMITTED", "MISSING", "INCOMPLETE"]),
  notes: z.string().optional()
});

router.use(requireAuth);

router.get("/items", listItems);
router.post("/items", requireRole("PREFECT", "ADMIN"), validate(itemSchema), createItem);
router.patch("/items/:id", requireRole("PREFECT", "ADMIN"), validate(updateSchema), updateItem);

router.get("/students/:studentId", getStudentChecklist);
router.patch(
  "/students/:studentId/items/:itemId",
  requireRole("PREFECT", "ADMIN"),
  validate(studentItemSchema),
  updateStudentChecklistItem
);

export default router;
