import express from "express";
import { z } from "zod";
import { login, me } from "../controllers/authController.js";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

router.post("/login", validate(loginSchema), login);
router.get("/me", requireAuth, me);

export default router;
