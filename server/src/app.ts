import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { env } from "./config/env.js";
import { actionPlanRouter } from "./modules/action-plan/action-plan.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { creditHealthRouter } from "./modules/credit-health/credit-health.routes.js";
import { disputesRouter } from "./modules/disputes/disputes.routes.js";
import { explainPlanRouter } from "./modules/explain-plan/explain-plan.routes.js";
import { lettersRouter } from "./modules/letters/letters.routes.js";
import { loanCostRouter } from "./modules/loan-cost/loan-cost.routes.js";
import { personasRouter } from "./modules/personas/personas.routes.js";
import { profileRouter } from "./modules/profile/profile.routes.js";
import { reportingCycleRouter } from "./modules/reporting-cycle/reporting-cycle.routes.js";
import { reportCheckRouter } from "./modules/report-check/report-check.routes.js";
import { errorHandler, notFound } from "./shared/http.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", env.TRUST_PROXY_HOPS);
  app.use(helmet());
  app.use(express.json({ limit: "20kb" }));
  app.use(rateLimit({ windowMs: 60_000, limit: 600, standardHeaders: "draft-8", legacyHeaders: false }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/loan-cost", loanCostRouter);
  app.use("/api/credit-health", creditHealthRouter);
  app.use("/api/action-plan", actionPlanRouter);
  app.use("/api/explain-plan", explainPlanRouter);
  app.use("/api/reporting-cycle", reportingCycleRouter);
  app.use("/api/letters", lettersRouter);
  app.use("/api/report-check", reportCheckRouter);
  app.use("/api/personas", personasRouter);

  app.use("/api/auth", authRouter);
  app.use("/api/me", profileRouter);
  app.use("/api/disputes", disputesRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
