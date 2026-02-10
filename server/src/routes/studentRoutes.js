import express from "express";
import { z } from "zod";
import {
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
  updatePocketMoney,
  deleteStudent,
  approveStudent
} from "../controllers/studentController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const createSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  admissionNo: z.string().min(3),
  grade: z.string().min(1),
  dorm: z.string().optional(),
  gender: z.enum(["M", "F", "O"]).optional(),
  dateOfBirth: z.string().optional(),
  parentIds: z.array(z.string()).optional()
});

const updateSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  admissionNo: z.string().min(3).optional(),
  grade: z.string().min(1).optional(),
  dorm: z.string().optional(),
  gender: z.enum(["M", "F", "O"]).optional(),
  dateOfBirth: z.string().optional(),
  parentIds: z.array(z.string()).optional()
});

const pocketSchema = z.object({
  amount: z.number().min(0),
  currency: z.string().optional()
});

router.use(requireAuth);

router.get("/", listStudents);
router.get("/:id", getStudent);
router.post("/", requireRole("ADMIN", "PREFECT", "PARENT"), validate(createSchema), createStudent);
router.patch("/:id", requireRole("ADMIN", "PREFECT"), validate(updateSchema), updateStudent);
router.patch("/:id/approve", requireRole("ADMIN", "PREFECT"), approveStudent);
router.patch("/:id/pocket-money", validate(pocketSchema), updatePocketMoney);
router.delete("/:id", requireRole("ADMIN"), deleteStudent);

export default router;
