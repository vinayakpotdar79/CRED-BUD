import { shortDate } from "../../shared/format.js";
import type { actionPlan } from "../action-plan/action-plan.service.js";
import type { Language, Reply } from "./explain-plan.schema.js";

export interface MaskedStep {
  id: string;
  title: string;
  why: string;
  when: string;
}

const TOKEN = /\{\{\s*(\w+)\s*\}\}/g;
const tokensIn = (text: string) => new Set([...text.matchAll(TOKEN)].map((match) => match[1]!));

const longDate = (iso: string, language: Language) =>
  new Intl.DateTimeFormat(language === "hi" ? "hi-IN-u-nu-latn" : "en-IN", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/**
 * Swaps every amount, percentage, date, count and card name for a named
 * placeholder, so the AI never sees or writes a real value.
 */
export function maskPlan(plan: ReturnType<typeof actionPlan>, language: Language) {
  const values = new Map<string, string>();
  const { payBy, reportingDate } = plan.cycle;

  const steps = plan.actions.map((action, i): MaskedStep => {
    const keep = (kind: string, value: string) => {
      let name = `${kind}_${i + 1}`;
      for (let n = 2; values.has(name); n++) name = `${kind}_${i + 1}_${n}`;
      values.set(name, value);
      return `{{${name}}}`;
    };
    const mask = (text: string, amountKind: string) =>
      text
        .replaceAll(shortDate(payBy), () => keep("pay_by_date", longDate(payBy, language)))
        .replaceAll(shortDate(reportingDate), () => keep("report_date", longDate(reportingDate, language)))
        .replace(/₹[\d,]+/g, (value) => keep(amountKind, value))
        .replace(/from (\d+%) to (\d+%)/g, (_, before: string, after: string) => `from ${keep("used_before", before)} to ${keep("used_after", after)}`)
        // Whatever number is left. Digits inside a placeholder follow "_".
        .replace(/(?<![\w])\d[\d,.]*%?/g, (value) => keep("number", value));

    // The card name is typed by the user, so cut it out by position before anything else.
    const payment = plan.split.payments.find((p) => p.cardIndex !== null && `card-${p.cardIndex}` === action.id);
    const title = payment ? mask(action.title.slice(0, -payment.name.length), "amount_to_pay") + keep("card_name", payment.name) : mask(action.title, "amount_to_pay");
    return { id: `step-${i + 1}`, title, why: mask(action.why, "amount_still_due"), when: mask(action.when, "amount_to_pay") };
  });
  return { steps, values };
}

/** Numbers, money words and score talk the AI must not add by itself. */
const FORBIDDEN = /\p{Nd}|[₹%{}]|\b(?:rs|inr|percent|hundred|thousand|lakhs?|crores?|scores?|points?|guaranteed?)\b|प्रतिशत|हज़ार|हजार|लाख|करोड़|करोड़|स्कोर|गारंटी/iu;
const MAX_STEP_LENGTH = 500;

/** Says what is wrong with a reply, or null when it is safe to show. */
export function problemWith(reply: Reply, steps: MaskedStep[]): string | null {
  if (reply.steps.length !== steps.length) return "wrong number of steps";
  for (const [i, step] of steps.entries()) {
    const { id, text } = reply.steps[i]!;
    if (id !== step.id) return "steps out of order";
    if (!text.trim() || text.length > MAX_STEP_LENGTH) return `${id}: empty or too long`;
    const wanted = tokensIn(`${step.title} ${step.why} ${step.when}`);
    const used = tokensIn(text);
    if (wanted.size !== used.size || [...wanted].some((token) => !used.has(token))) return `${id}: placeholders changed`;
    if (FORBIDDEN.test(text.replace(TOKEN, ""))) return `${id}: added a number or a promise`;
  }
  return null;
}

export const fill = (text: string, values: Map<string, string>) => text.replace(TOKEN, (_, name: string) => values.get(name) ?? "");
