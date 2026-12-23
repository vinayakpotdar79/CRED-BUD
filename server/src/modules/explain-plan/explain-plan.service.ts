import { HttpError } from "../../shared/http.js";
import { actionPlan } from "../action-plan/action-plan.service.js";
import type { ExplainPlanInput, Reply } from "./explain-plan.schema.js";
import { type Ask, askGroq } from "./groq.js";
import { fill, maskPlan, problemWith } from "./mask.js";

const ATTEMPTS = 2;
const MAX_CACHED = 200;

/** Checked replies by plan shape. They hold placeholders only, so people can share them. */
const cache = new Map<string, Reply>();

/** The rules make the plan. The AI only rewords it, and its text is checked before use. */
export async function explainPlan({ language, budget, ...profile }: ExplainPlanInput, today: string, ask: Ask = askGroq) {
  const { steps, values } = maskPlan(actionPlan(profile, today, budget), language);
  const key = JSON.stringify([language, steps]);

  let reply = cache.get(key);
  for (let attempt = 1; !reply && attempt <= ATTEMPTS; attempt++) {
    try {
      const candidate = await ask(steps, language);
      const problem = problemWith(candidate, steps);
      if (problem) throw new Error(`Reply rejected, ${problem}`);
      reply = candidate;
    } catch (error) {
      console.warn(`explain-plan attempt ${attempt}: ${(error as Error).message}`);
    }
  }
  if (!reply) throw new HttpError(503, "We couldn't explain your plan right now. The steps on this page are still correct.");

  if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value!);
  cache.set(key, reply);
  return { language, steps: reply.steps.map(({ text }) => fill(text, values)) };
}
