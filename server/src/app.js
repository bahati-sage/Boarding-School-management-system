import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import env from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import checklistRoutes from "./routes/checklistRoutes.js";
import financeRoutes from "./routes/financeRoutes.js";
import behaviorRoutes from "./routes/behaviorRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
// app.use(
//   morgan("combined", {
//     skip: (req) => req.originalUrl?.startsWith("/socket.io")
//   })
// );

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", environment: env.nodeEnv });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/checklists", checklistRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/behavior", behaviorRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

// Ignore stray Socket.IO polling requests if the client isn't using it.
// app.use("/socket.io", (req, res) => res.status(204).end());

app.use(notFound);
app.use(errorHandler);

export default app;
