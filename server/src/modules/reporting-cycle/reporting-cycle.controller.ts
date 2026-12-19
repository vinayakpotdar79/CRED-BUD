import type { RequestHandler } from "express";
import { todayInIndia } from "../../shared/format.js";
import { reportingCycle } from "./reporting-cycle.service.js";

export const getReportingCycle: RequestHandler = (_req, res) => {
  res.json(reportingCycle(todayInIndia()));
};
