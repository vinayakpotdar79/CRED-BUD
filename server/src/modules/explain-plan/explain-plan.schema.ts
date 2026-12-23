import { z } from "zod";
import { actionPlanSchema } from "../action-plan/action-plan.schema.js";

export const LANGUAGES = ["en", "hi"] as const;
export type Language = (typeof LANGUAGES)[number];

export const explainPlanSchema = actionPlanSchema.extend({ language: z.enum(LANGUAGES) });
export type ExplainPlanInput = z.infer<typeof explainPlanSchema>;

/** The shape the AI must answer in. */
export const replySchema = z.object({ steps: z.array(z.object({ id: z.string(), text: z.string() })) });
export type Reply = z.infer<typeof replySchema>;
