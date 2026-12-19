/** Mirrors the server responses. See docs/api.md. */
export interface Card {
  name: string;
  limit: number;
  balance: number;
}

export interface Profile {
  score: number;
  cards: Card[];
  missedPayments: number;
  overdueAmount: number;
  enquiries: number;
  oldestAccountYears: number;
  hasSecuredLoan: boolean;
}

export interface Persona {
  id: string;
  name: string;
  summary: string;
  loanAmount: number;
  tenureYears: number;
  profile: Profile;
}

export interface Band {
  id: string;
  min: number;
  max: number;
  label: string;
  rate: number;
  emi: number;
  totalInterest: number;
}

export interface LoanCost {
  bands: Band[];
  note: string;
}

export interface Factor {
  id: string;
  label: string;
  status: "good" | "watch" | "fix";
  value: string;
  meaning: string;
  influence: "High" | "Medium" | "Low";
}

export interface CreditHealth {
  factors: Factor[];
  utilisation: number;
}

export interface Action {
  id: string;
  title: string;
  why: string;
  impact: "High" | "Medium" | "Low";
  effort: string;
  when: string;
  link?: "dispute";
}

export interface ActionPlan {
  cycle: { today: string; reportingDate: string; payBy: string; daysLeft: number; monthDates: string[] };
  actions: Action[];
  summary: { paydown: number; utilisationNow: number; utilisationAfter: number };
}

export interface Letter {
  subject: string;
  body: string;
}
