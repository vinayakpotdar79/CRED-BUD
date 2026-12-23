import type { RequestHandler } from "express";
import { reportCheckSchema } from "./report-check.schema.js";
import { checkReport } from "./report-check.service.js";

/** Nothing here is stored or logged. */
export const postReportCheck: RequestHandler = (req, res) => {
  res.json(checkReport(reportCheckSchema.parse(req.body)));
};
