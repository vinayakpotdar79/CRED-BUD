import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../app.js";
import { actionPlan } from "../action-plan/action-plan.service.js";
import type { ExplainPlanInput, Reply } from "./explain-plan.schema.js";
import { explainPlan } from "./explain-plan.service.js";
import type { Ask } from "./groq.js";
import { maskPlan, problemWith, type MaskedStep } from "./mask.js";

const today = "2026-12-24";
const input: ExplainPlanInput = {
  score: 641,
  cards: [
    { name: "HDFC 1234", limit: 150_000, balance: 118_000 },
    { name: "Pay", limit: 80_000, balance: 61_000 },
  ],
  missedPayments: 2,
  overdueAmount: 7_300,
  enquiries: 4,
  oldestAccountYears: 2,
  hasSecuredLoan: true,
  language: "en",
};
/** Behaves like a perfect AI: joins the masked text of each step. */
const echo = (steps: MaskedStep[]): Reply => ({ steps: steps.map((s) => ({ id: s.id, text: `${s.title}. ${s.why} ${s.when}` })) });
const { language: _, ...profile } = input;
const { steps } = maskPlan(actionPlan(profile, today), "en");
const good = echo(steps);
const withFirst = (change: (text: string) => string): Reply => ({ steps: good.steps.map((s, i) => (i ? s : { ...s, text: change(s.text) })) });

describe("what the AI is sent", () => {
  it("holds no number, amount, date or card name", () => {
    const sent = JSON.stringify(steps);
    expect(sent.replace(/\{\{\w+\}\}|step-\d+/g, "")).not.toMatch(/\d|₹|%/);
    expect(sent).not.toMatch(/HDFC|Dec|641/);
  });
});

describe("the reply check", () => {
  it("accepts a faithful reply", () => expect(problemWith(good, steps)).toBeNull());

  it.each([
    ["a missing placeholder", (t: string) => t.replace(/\{\{\w+\}\}/, "some money")],
    ["an invented placeholder", (t: string) => `${t} {{amount_9}}`],
    ["an added number", (t: string) => `${t} Do it in 5 days.`],
    ["a Hindi digit", (t: string) => `${t} ५`],
    ["a score promise", (t: string) => `${t} Your score will go up.`],
    ["a Hindi amount word", (t: string) => `${t} दो लाख`],
    ["empty text", () => " "],
  ])("rejects %s", (_name, change) => expect(problemWith(withFirst(change), steps)).not.toBeNull());

  it("rejects missing or reordered steps", () => {
    expect(problemWith({ steps: good.steps.slice(1) }, steps)).not.toBeNull();
    expect(problemWith({ steps: [...good.steps].reverse() }, steps)).not.toBeNull();
  });
});

describe("explaining a plan", () => {
  it("puts the plan's own values back", async () => {
    const plan = actionPlan(profile, today);
    const { steps: text } = await explainPlan(input, today, async (s) => echo(s));
    for (const [i, action] of plan.actions.entries()) expect(text[i]).toContain(action.title);
    expect(text.join(" ")).not.toMatch(/[{}]/);
  });

  it("reuses a checked reply for another person with the same steps", async () => {
    const ask = vi.fn<Ask>(async (s) => echo(s));
    const { steps: text } = await explainPlan({ ...input, overdueAmount: 9_100 }, today, ask);
    expect(ask).not.toHaveBeenCalled();
    expect(text.join(" ")).toContain("₹9,100");
  });

  it("writes dates in Hindi", async () => {
    const { steps: text } = await explainPlan({ ...input, language: "hi" }, today, async (s) => echo(s));
    expect(text.join(" ")).toContain("29 दिसंबर");
  });

  it("tries twice, then gives up without showing the bad reply", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const once = { ...input, enquiries: 0 };
    const ask = vi.fn<Ask>(async () => ({ steps: [] }));
    await expect(explainPlan(once, today, ask)).rejects.toMatchObject({ status: 503 });
    expect(ask).toHaveBeenCalledTimes(2);
    ask.mockRejectedValueOnce(new Error("timeout")).mockImplementation(async (s) => echo(s));
    await expect(explainPlan(once, today, ask)).resolves.toMatchObject({ language: "en" });
  });

  it("is off without a key", async () => {
    const app = createApp();
    await request(app).get("/api/explain-plan").expect(200, { available: false });
    await request(app).post("/api/explain-plan").send(input).expect(503);
    await request(app).post("/api/explain-plan").send({ ...input, language: "fr" }).expect(400);
  });
});
