import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { getAvailability, postExplainPlan } from "./explain-plan.controller.js";

/** Each request can cost an AI call. */
const aiLimit = rateLimit({
  windowMs: 60_000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "That's a lot of explanations. Try again in a minute." },
});

export const explainPlanRouter = Router().get("/", getAvailability).post("/", aiLimit, postExplainPlan);
