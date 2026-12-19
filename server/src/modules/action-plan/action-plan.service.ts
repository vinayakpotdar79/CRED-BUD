import { inr, shortDate } from "../../shared/format.js";
import type { Profile } from "../credit-health/credit-health.schema.js";
import { utilisation } from "../credit-health/credit-health.service.js";
import { reportingCycle } from "../reporting-cycle/reporting-cycle.service.js";

const TARGET_UTILISATION = 0.3;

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

export function actionPlan(profile: Profile, today: string) {
  const cycle = reportingCycle(today);
  const by = `By ${shortDate(cycle.payBy)}`;
  const actions: Action[] = [];

  if (profile.overdueAmount > 0) {
    actions.push({
      id: "overdue",
      title: `Clear ${inr(profile.overdueAmount)} overdue`,
      why: "An unpaid amount keeps being reported until you settle it in full.",
      impact: "High",
      effort: "One payment",
      when: by,
      amount: profile.overdueAmount,
    });
  }

  let paydown = 0;
  const cardsAfter = profile.cards.map((card, index) => {
    const target = Math.floor(card.limit * TARGET_UTILISATION);
    const amount = Math.ceil(card.balance - target);
    if (amount <= 0) return card;
    paydown += amount;
    const before = Math.round((card.balance / card.limit) * 100);
    actions.push({
      id: `card-${index}`,
      title: `Pay ${inr(amount)} on ${card.name}`,
      why: `Takes this card from ${before}% to 30% used before the ${shortDate(cycle.reportingDate)} report.`,
      impact: before > 50 ? "High" : "Medium",
      effort: "One payment",
      when: by,
      amount,
    });
    return { ...card, balance: target };
  });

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
    title: "Check your report for entries that are not yours",
    why: "A wrong account or late mark can be disputed, free of charge.",
    impact: "Medium",
    effort: "15 minutes",
    when: "This week",
    link: "dispute",
  });

  return {
    cycle,
    actions: actions.sort((a, b) => RANK[a.impact] - RANK[b.impact]),
    summary: {
      paydown,
      utilisationNow: utilisation(profile.cards),
      utilisationAfter: utilisation(cardsAfter),
    },
  };
}
