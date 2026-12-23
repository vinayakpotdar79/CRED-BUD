import type { LoanCost } from "@/lib/types";
import { useApi } from "@/lib/use-api";

/** Cost of a score for a loan, compared with the best band and the next one up. */
export function useLoanCost(score: number, loanAmount: number, tenureYears: number) {
  const { data, error, retry } = useApi<LoanCost>("/api/loan-cost", { loanAmount, tenureYears });
  const current = data?.bands.find((b) => score >= b.min && score <= b.max);
  if (!data || !current) return { error, retry };

  const best = data.bands[0]!;
  const next = [...data.bands].sort((a, b) => a.min - b.min).find((b) => b.min > current.max);
  return {
    error,
    retry,
    cost: {
      bands: data.bands,
      note: data.note,
      current,
      best,
      next,
      extra: current.totalInterest - best.totalInterest,
      saving: next ? current.totalInterest - next.totalInterest : 0,
    },
  };
}
