import { z } from "zod";
import { hasPersonalId, PERSONAL_ID_MESSAGE } from "../../shared/pii.js";

const text = (max: number) => z.string().trim().min(1, "Fill this in").max(max);

export const BUREAUS = ["TransUnion CIBIL", "Experian", "Equifax", "CRIF High Mark"] as const;
export const ISSUES = ["not-mine", "wrong-late-payment", "wrong-balance", "closed-shown-open", "duplicate", "unknown-enquiry", "wrong-personal-details"] as const;

/** Which entry is disputed. Lender and type are enough, so numbers are refused. */
export const disputedAccount = text(120).refine((value) => !hasPersonalId(value), PERSONAL_ID_MESSAGE);

export const letterSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("rate-reduction"),
    name: text(60),
    lender: text(60),
    loanLast4: z.string().regex(/^\d{4}$/, "Enter the last 4 digits"),
    currentRate: z.number().min(1).max(30),
    score: z.number().int().min(300).max(900),
  }),
  z.object({
    type: z.literal("dispute"),
    name: text(60),
    bureau: z.enum(BUREAUS),
    account: disputedAccount,
    issue: z.enum(ISSUES),
  }),
]);

export type LetterInput = z.infer<typeof letterSchema>;
