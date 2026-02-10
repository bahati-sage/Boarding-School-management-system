import express from "express";
import { z } from "zod";
import { createUser, listUsers, updateUser, disableUser } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["ADMIN", "PREFECT", "PARENT"]),
  phone: z.string().optional(),
  studentIds: z.array(z.string()).optional()
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["ADMIN", "PREFECT", "PARENT"]).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  phone: z.string().optional(),
  studentIds: z.array(z.string()).optional()
});

router.use(requireAuth, requireRole("ADMIN"));

router.get("/", listUsers);
router.post("/", validate(createSchema), createUser);
router.patch("/:id", validate(updateSchema), updateUser);
router.patch("/:id/disable", disableUser);

export default router;
