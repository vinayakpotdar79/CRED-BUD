import { z } from "zod";

export const cardSchema = z.object({
  name: z.string().trim().min(1).max(40),
  limit: z.number().int().positive().max(10_000_000),
  balance: z.number().int().min(0).max(10_000_000),
});

export const profileSchema = z.object({
  score: z.number().int().min(300).max(900),
  cards: z.array(cardSchema).max(10),
  missedPayments: z.number().int().min(0).max(24),
  overdueAmount: z.number().int().min(0).max(100_000_000),
  enquiries: z.number().int().min(0).max(50),
  oldestAccountYears: z.number().min(0).max(60),
  hasSecuredLoan: z.boolean(),
});

export type Profile = z.infer<typeof profileSchema>;
