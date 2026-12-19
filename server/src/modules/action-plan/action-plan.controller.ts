import type { RequestHandler } from "express";
import { todayInIndia } from "../../shared/format.js";
import { profileSchema } from "../credit-health/credit-health.schema.js";
import { actionPlan } from "./action-plan.service.js";

export const postActionPlan: RequestHandler = (req, res) => {
  res.json(actionPlan(profileSchema.parse(req.body), todayInIndia()));
};
