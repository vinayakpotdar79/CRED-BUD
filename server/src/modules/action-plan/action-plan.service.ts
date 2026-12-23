import { inr, shortDate } from "../../shared/format.js";
import type { Profile } from "../credit-health/credit-health.schema.js";
import { budgetPlan } from "../budget-plan/budget-plan.service.js";
import { reportingCycle } from "../reporting-cycle/reporting-cycle.service.js";

export interface Action {
  id: string;
  title: string;
  why: string;
  impact: "High" | "Medium" | "Low";
  effort: string;
  when: string;
  amount?: number;
  link?: "dispute";
}

const RANK = { High: 0, Medium: 1, Low: 2 } as const;

export function actionPlan(profile: Profile, today: string, budget?: number | null) {
  const cycle = reportingCycle(today);
  const by = `By ${shortDate(cycle.payBy)}`;
  const split = budgetPlan(profile, budget);
  const actions: Action[] = [];

  for (const { cardIndex, name, amount, usedBefore, usedAfter } of split.payments) {
    if (cardIndex === null) {
      const partial = amount < profile.overdueAmount;
      actions.push({
        id: "overdue",
        title: partial ? `Pay ${inr(amount)} towards your overdue` : `Clear ${inr(amount)} overdue`,
        why: partial
          ? `${inr(profile.overdueAmount - amount)} will still be overdue. Ask your lender about a payment plan.`
          : "An unpaid amount keeps being reported until you settle it in full.",
        impact: "High",
        effort: "One payment",
        when: by,
        amount,
      });
    } else {
      actions.push({
        id: `card-${cardIndex}`,
        title: `Pay ${inr(amount)} on ${name}`,
        why: `Takes this card from ${usedBefore}% to ${usedAfter}% used before the ${shortDate(cycle.reportingDate)} report.`,
        impact: usedBefore! > 50 ? "High" : "Medium",
        effort: "One payment",
        when: by,
        amount,
      });
    }
  }

  if (profile.missedPayments > 0) {
    actions.push({
      id: "autopay",
      title: "Turn on autopay for every EMI and card",
      why: "One more late payment undoes months of progress. Autopay removes that risk.",
      impact: "High",
      effort: "10 minutes",
      when: "Today",
    });
  }
  if (profile.enquiries >= 2) {
    actions.push({
      id: "pause",
      title: "Pause new loan and card applications",
      why: `You have ${profile.enquiries} recent checks. Let them age.`,
      impact: "Medium",
      effort: "Just wait",
      when: "Next 6 months",
    });
  }
  if (profile.oldestAccountYears < 3) {
    actions.push({
      id: "keep-old",
      title: "Keep your oldest card open",
      why: "Closing it shortens your history and lowers your total limit.",
      impact: "Low",
      effort: "Nothing to do",
      when: "Ongoing",
    });
  }
  actions.push({
    id: "report-check",
    title: "Check your credit report for mistakes",
    why: "A wrong account or late mark can be disputed, free of charge.",
    impact: "Medium",
    effort: "15 minutes",
    when: "This week",
    link: "dispute",
  });

  return {
    cycle,
    actions: actions.sort((a, b) => RANK[a.impact] - RANK[b.impact]),
    split,
  };
}
