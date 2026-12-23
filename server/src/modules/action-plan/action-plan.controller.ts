import type { RequestHandler } from "express";
import { todayInIndia } from "../../shared/format.js";
import { actionPlanSchema } from "./action-plan.schema.js";
import { actionPlan } from "./action-plan.service.js";

export const postActionPlan: RequestHandler = (req, res) => {
  const { budget, ...profile } = actionPlanSchema.parse(req.body);
  res.json(actionPlan(profile, todayInIndia(), budget));
};
