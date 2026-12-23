import type { RequestHandler } from "express";
import { env } from "../../config/env.js";
import { todayInIndia } from "../../shared/format.js";
import { HttpError } from "../../shared/http.js";
import { explainPlanSchema } from "./explain-plan.schema.js";
import { explainPlan } from "./explain-plan.service.js";

/** Lets the client hide the feature when no key is set. */
export const getAvailability: RequestHandler = (_req, res) => {
  res.json({ available: Boolean(env.GROQ_API_KEY) });
};

export const postExplainPlan: RequestHandler = async (req, res) => {
  const input = explainPlanSchema.parse(req.body);
  if (!env.GROQ_API_KEY) throw new HttpError(503, "Plan explanations are switched off.");
  res.json(await explainPlan(input, todayInIndia()));
};
