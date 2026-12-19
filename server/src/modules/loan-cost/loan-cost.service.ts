import { BASE_RATE, RATE_BANDS } from "../../config/rate-bands.js";
import type { LoanCostInput } from "./loan-cost.schema.js";

/** Standard reducing-balance EMI. */
export function emi(principal: number, annualRate: number, months: number): number {
  const r = annualRate / 1200;
  if (r === 0) return principal / months;
  const growth = (1 + r) ** months;
  return (principal * r * growth) / (growth - 1);
}

export function loanCost({ loanAmount, tenureYears }: LoanCostInput) {
  const months = tenureYears * 12;
  return {
    bands: RATE_BANDS.map(({ spread, ...band }) => {
      const rate = Number((BASE_RATE + spread).toFixed(2));
      const monthly = emi(loanAmount, rate, months);
      return { ...band, rate, emi: Math.round(monthly), totalInterest: Math.round(monthly * months - loanAmount) };
    }),
    note: "Illustrative rates. Your lender also looks at income, loan-to-value and property.",
  };
}
