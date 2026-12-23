import express from "express";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/auth.js";
import expenseRoutes from "./routes/expenses.js";
import { db } from "./db.js";

const app = express();

// Local dev origins are always allowed. Production frontend comes from
// FRONTEND_URL (comma separated if there is more than one, e.g. Vercel previews).
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header: curl, health checks, server to server.
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin.replace(/\/$/, ""))) return callback(null, true);
      // Not allowed: no CORS headers, the browser blocks it.
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json());

app.get("/", (req, res) => res.json({ ok: true, service: "koreExpense API" }));
app.get("/health", async (req, res) => {
  try {
    await db("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, database: "unavailable" });
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`koreExpense API running on port ${port}`));
