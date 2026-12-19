import { Router } from "express";
import { postLoanCost } from "./loan-cost.controller.js";

export const loanCostRouter = Router().post("/", postLoanCost);
