import { describe, expect, it } from "vitest";
import { budgetPlan } from "./budget-plan.service.js";

const cards = [
  { name: "Axis", limit: 80_000, balance: 31_000 },
  { name: "HDFC", limit: 150_000, balance: 118_000 },
];

describe("budget plan", () => {
  it("shows the full amount when there is no budget", () => {
    expect(budgetPlan({ cards, overdueAmount: 0 })).toMatchObject({ needed: 80_000, shortfall: 0, leftover: 0 });
  });

  it("puts a small budget on the most-used card", () => {
    const plan = budgetPlan({ cards, overdueAmount: 0 }, 20_000);
    expect(plan.payments).toEqual([{ cardIndex: 1, name: "HDFC", amount: 20_000, usedBefore: 79, usedAfter: 65 }]);
    expect(plan).toMatchObject({ shortfall: 60_000, utilisationNow: 65, utilisationAfter: 56 });
  });

  it("clears overdue before cards", () => {
    const plan = budgetPlan({ cards, overdueAmount: 7_000 }, 5_000);
    expect(plan.payments).toHaveLength(1);
    expect(plan.payments[0]).toMatchObject({ cardIndex: null, amount: 5_000 });
    expect(plan.shortfall).toBe(82_000);
  });

  it("leaves extra money unspent", () => {
    expect(budgetPlan({ cards, overdueAmount: 0 }, 100_000)).toMatchObject({ leftover: 20_000, shortfall: 0 });
  });

  it("handles a zero budget and no cards", () => {
    expect(budgetPlan({ cards, overdueAmount: 0 }, 0)).toMatchObject({ payments: [], shortfall: 80_000, utilisationAfter: 65 });
    expect(budgetPlan({ cards: [], overdueAmount: 0 }, 500)).toMatchObject({ payments: [], needed: 0, leftover: 500 });
  });

  it("never spends more than the budget", () => {
    for (const budget of [1, 999, 45_678, 73_000, 80_001]) {
      const plan = budgetPlan({ cards, overdueAmount: 3_000 }, budget);
      expect(plan.payments.reduce((sum, p) => sum + p.amount, 0) + plan.leftover).toBe(budget);
    }
  });
});
