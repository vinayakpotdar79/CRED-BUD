import type { RequestHandler } from "express";
import { profileSchema } from "./credit-health.schema.js";
import { creditHealth } from "./credit-health.service.js";

export const postCreditHealth: RequestHandler = (req, res) => {
  res.json(creditHealth(profileSchema.parse(req.body)));
};
