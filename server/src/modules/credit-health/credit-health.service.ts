import type { Profile } from "./credit-health.schema.js";

export type Status = "good" | "watch" | "fix";

export interface Factor {
  id: "payments" | "utilisation" | "enquiries" | "age" | "mix";
  label: string;
  status: Status;
  value: string;
  meaning: string;
  influence: "High" | "Medium" | "Low";
}

/** Share of total card limit in use, as a whole percent. */
export function utilisation(cards: Profile["cards"]): number {
  const limit = cards.reduce((sum, c) => sum + c.limit, 0);
  const balance = cards.reduce((sum, c) => sum + c.balance, 0);
  return limit === 0 ? 0 : Math.round((balance / limit) * 100);
}

export function creditHealth(profile: Profile): { factors: Factor[]; utilisation: number } {
  const used = utilisation(profile.cards);
  const late = profile.missedPayments > 0 || profile.overdueAmount > 0;

  const factors: Factor[] = [
    {
      id: "payments",
      label: "Paying on time",
      influence: "High",
      status: late ? "fix" : "good",
      value: late ? `${profile.missedPayments} missed in 12 months` : "No missed payments",
      meaning: late
        ? "Late or unpaid dues hurt the most. Clear them first."
        : "Your strongest asset. Keep it that way.",
    },
    {
      id: "utilisation",
      label: "Card limit used",
      influence: "High",
      status: used <= 30 ? "good" : used <= 50 ? "watch" : "fix",
      value: profile.cards.length ? `${used}% of your limit` : "No cards",
      meaning:
        used <= 30
          ? "Under 30% is a comfortable level."
          : "Using a large share of your limit looks like you depend on credit.",
    },
    {
      id: "enquiries",
      label: "Recent applications",
      influence: "Medium",
      status: profile.enquiries <= 1 ? "good" : profile.enquiries <= 3 ? "watch" : "fix",
      value: `${profile.enquiries} in 6 months`,
      meaning: "Each loan or card application adds a check on your report.",
    },
    {
      id: "age",
      label: "Length of history",
      influence: "Medium",
      status: profile.oldestAccountYears >= 3 ? "good" : "watch",
      value: `${profile.oldestAccountYears} years`,
      meaning: "Older accounts give lenders more to judge you by.",
    },
    {
      id: "mix",
      label: "Type of credit",
      influence: "Low",
      status: profile.hasSecuredLoan ? "good" : "watch",
      value: profile.hasSecuredLoan ? "Secured and unsecured" : "Unsecured only",
      meaning: "A mix helps a little. Never borrow just to improve it.",
    },
  ];

  return { factors, utilisation: used };
}
