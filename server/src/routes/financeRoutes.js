import express from "express";
import { z } from "zod";
import {
  listFees,
  createFee,
  updateFee,
  getStudentFinancials,
  listPayments,
  updatePayment
} from "../controllers/financeController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const feeSchema = z.object({
  name: z.string().min(2),
  amount: z.number().min(0),
  currency: z.string().optional(),
  required: z.boolean().optional(),
  active: z.boolean().optional()
});

const updateFeeSchema = z.object({
  name: z.string().min(2).optional(),
  amount: z.number().min(0).optional(),
  currency: z.string().optional(),
  required: z.boolean().optional(),
  active: z.boolean().optional()
});

const paymentSchema = z.object({
  amountPaid: z.number().min(0),
  status: z.enum(["PAID", "PARTIAL", "UNPAID"]),
  method: z.string().optional()
});

router.use(requireAuth);

router.get("/fees", listFees);
router.post("/fees", requireRole("PREFECT", "ADMIN"), validate(feeSchema), createFee);
router.patch("/fees/:id", requireRole("PREFECT", "ADMIN"), validate(updateFeeSchema), updateFee);

router.get("/payments", requireRole("PREFECT", "ADMIN"), listPayments);
router.get("/students/:studentId", getStudentFinancials);
router.patch(
  "/students/:studentId/fees/:feeId",
  requireRole("PREFECT", "ADMIN"),
  validate(paymentSchema),
  updatePayment
);

export default router;
