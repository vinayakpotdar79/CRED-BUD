import type { RequestHandler } from "express";
import { loanCostSchema } from "./loan-cost.schema.js";
import { loanCost } from "./loan-cost.service.js";

export const postLoanCost: RequestHandler = (req, res) => {
  res.json(loanCost(loanCostSchema.parse(req.body)));
};
