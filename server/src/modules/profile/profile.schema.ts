import { z } from "zod";
import { profileSchema } from "../credit-health/credit-health.schema.js";
import { loanCostSchema } from "../loan-cost/loan-cost.schema.js";

export const numbersSchema = profileSchema.extend(loanCostSchema.shape);
export const budgetSchema = z.object({ budget: z.number().int().min(0).max(100_000_000).nullable() });
export const doneSchema = z.object({ done: z.boolean() });
export const actionIdSchema = z.string().regex(/^[a-z0-9-]{1,40}$/);

export type Numbers = z.infer<typeof numbersSchema>;
