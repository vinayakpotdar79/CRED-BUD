import { z } from "zod";
import { hasPersonalId, PERSONAL_ID_MESSAGE } from "../../shared/pii.js";
import { ISSUES } from "../letters/letters.schema.js";

const label = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Fill this in")
    .max(max)
    .refine((text) => !hasPersonalId(text), PERSONAL_ID_MESSAGE);
const rupees = z.number().int().min(0).max(100_000_000).nullable();

export const ACCOUNT_TYPES = [
  "Credit card",
  "Home loan",
  "Personal loan",
  "Vehicle loan",
  "Gold loan",
  "Education loan",
  "Consumer loan",
  "Business loan",
  "Other account",
] as const;

/** Strict on purpose: an unexpected field is rejected, never ignored. */
export const reportCheckSchema = z.strictObject({
  accounts: z
    .array(
      z.strictObject({
        lender: label(40),
        type: z.enum(ACCOUNT_TYPES),
        closed: z.boolean(),
        balance: rupees,
        limit: rupees,
        overdue: rupees,
        lateMonths: z.number().int().min(0).max(36),
      }),
    )
    .max(40),
  /** Problems the person spotted. */
  spotted: z.array(z.strictObject({ issue: z.enum(ISSUES), account: label(120) })).max(60),
});

export type ReportCheckInput = z.infer<typeof reportCheckSchema>;
export type ReportAccount = ReportCheckInput["accounts"][number];
