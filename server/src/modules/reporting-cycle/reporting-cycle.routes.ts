import { Router } from "express";
import { getReportingCycle } from "./reporting-cycle.controller.js";

export const reportingCycleRouter = Router().get("/", getReportingCycle);
