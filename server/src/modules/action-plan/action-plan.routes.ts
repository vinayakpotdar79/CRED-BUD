import { Router } from "express";
import { postActionPlan } from "./action-plan.controller.js";

export const actionPlanRouter = Router().post("/", postActionPlan);
