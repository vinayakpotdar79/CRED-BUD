import { describe, expect, it } from "vitest";
import { actionPlan } from "./action-plan.service.js";

const clean = {
  score: 800,
  cards: [{ name: "Card A", limit: 100_000, balance: 20_000 }],
  missedPayments: 0,
  overdueAmount: 0,
  enquiries: 0,
  oldestAccountYears: 6,
  hasSecuredLoan: true,
};

describe("action plan", () => {
  it("only asks for a report check when nothing is wrong", () => {
    expect(actionPlan(clean, "2026-12-19").actions.map((a) => a.id)).toEqual(["report-check"]);
  });

  it("works out the amount that brings a card to 30%", () => {
    const plan = actionPlan({ ...clean, cards: [{ name: "Card A", limit: 100_000, balance: 68_000 }] }, "2026-12-19");
    expect(plan.summary).toEqual({ paydown: 38_000, utilisationNow: 68, utilisationAfter: 30 });
  });

  it("puts high impact actions first", () => {
    const plan = actionPlan({ ...clean, enquiries: 4, overdueAmount: 5_000 }, "2026-12-19");
    expect(plan.actions[0]?.id).toBe("overdue");
  });
});
