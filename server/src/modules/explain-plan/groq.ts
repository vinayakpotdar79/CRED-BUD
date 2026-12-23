import { env } from "../../config/env.js";
import { type Language, type Reply, replySchema } from "./explain-plan.schema.js";
import type { MaskedStep } from "./mask.js";

const URL = "https://api.groq.com/openai/v1/chat/completions";
const TIMEOUT_MS = 12_000;

const STYLE = {
  en: "simple, warm English that someone new to credit can follow. Avoid jargon",
  hi: "simple, everyday Hindi in Devanagari script, the way people speak. Keep common words such as card, loan, EMI, autopay and report, written in Devanagari. Address the reader as आप",
};

const instructions = (language: Language) => `You rewrite the steps of a credit plan for an Indian borrower in ${STYLE[language]}.

For each step, write two or three short sentences: what to do, by when, and why.

Rules:
- Words like {{amount_to_pay_1}} are placeholders for real values. Copy every placeholder of a step into your text for that step exactly as written, including the braces. Never invent, rename, translate or move one to another step.
- Write no digits, amounts, percentages or number words of your own.
- used_before is how much of the card limit is used now, and used_after is how much will be used after paying. Never swap them.
- Say only what the step says. Add no advice, no promises and nothing about credit scores or points.
- Return the same steps, with the same ids, in the same order. Plain text only.`;

const REPLY_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "explained_plan",
    strict: true,
    schema: {
      type: "object",
      properties: {
        steps: {
          type: "array",
          items: { type: "object", properties: { id: { type: "string" }, text: { type: "string" } }, required: ["id", "text"], additionalProperties: false },
        },
      },
      required: ["steps"],
      additionalProperties: false,
    },
  },
};

export type Ask = (steps: MaskedStep[], language: Language) => Promise<Reply>;

/** Sends masked steps only. Errors carry the status, never the content. */
export const askGroq: Ask = async (steps, language) => {
  const response = await fetch(URL, {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.GROQ_MODEL,
      reasoning_effort: "low",
      max_completion_tokens: 4000,
      response_format: REPLY_FORMAT,
      messages: [
        { role: "system", content: instructions(language) },
        { role: "user", content: JSON.stringify({ steps }) },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Groq answered ${response.status}`);
  const json = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return replySchema.parse(JSON.parse(json.choices?.[0]?.message?.content ?? ""));
};
