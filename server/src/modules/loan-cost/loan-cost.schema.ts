import { z } from "zod";

export const loanCostSchema = z.object({
  loanAmount: z.number().int().min(100_000).max(100_000_000),
  tenureYears: z.number().int().min(1).max(30),
});

export type LoanCostInput = z.infer<typeof loanCostSchema>;
