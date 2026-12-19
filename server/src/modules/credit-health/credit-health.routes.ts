import { Router } from "express";
import { postCreditHealth } from "./credit-health.controller.js";

export const creditHealthRouter = Router().post("/", postCreditHealth);
