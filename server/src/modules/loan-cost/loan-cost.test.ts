import { describe, expect, it } from "vitest";
import { emi, loanCost } from "./loan-cost.service.js";

describe("loan cost", () => {
  it("matches a known EMI", () => {
    expect(Math.round(emi(5_000_000, 7.15, 240))).toBe(39216);
  });

  it("handles a zero rate", () => {
    expect(emi(120_000, 0, 12)).toBe(10_000);
  });

  it("costs more as the score band drops", () => {
    const totals = loanCost({ loanAmount: 5_000_000, tenureYears: 20 }).bands.map((b) => b.totalInterest);
    expect(totals).toEqual([...totals].sort((a, b) => a - b));
  });
});
