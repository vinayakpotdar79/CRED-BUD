import { z } from "zod";
import { BUREAUS, disputedAccount, ISSUES } from "../letters/letters.schema.js";

export const newDisputeSchema = z.object({
  bureau: z.enum(BUREAUS),
  account: disputedAccount,
  issue: z.enum(ISSUES),
});
export const statusSchema = z.object({ status: z.enum(["draft", "sent", "resolved"]) });

export type NewDispute = z.infer<typeof newDisputeSchema>;
export type Status = z.infer<typeof statusSchema>["status"];
