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

/** Everything the setup form collects. */
export interface Numbers extends Profile {
  loanAmount: number;
  tenureYears: number;
}

export interface TimelineEntry {
  day: string;
  score: number;
  utilisation: number;
  scoreChange: number | null;
  changes: { field: "utilisation" | "cardBalance" | "overdueAmount" | "missedPayments" | "enquiries"; from: number; to: number; better: boolean }[];
}

export interface Persona {
  id: string;
  name: string;
  summary: string;
  loanAmount: number;
  tenureYears: number;
  profile: Profile;
  timeline: TimelineEntry[];
}

export interface Own {
  loanAmount: number;
  tenureYears: number;
  budget: number | null;
  profile: Profile;
  done: string[];
  timeline: TimelineEntry[];
}

export interface Account {
  email: string | null;
  own: Own | null;
}

export interface Dispute {
  id: string;
  bureau: string;
  account: string;
  issue: string;
  status: "draft" | "sent" | "resolved";
  sentOn: string | null;
  daysSinceSent: number | null;
  overdue: boolean;
}

export interface ReportAccount {
  lender: string;
  type: "Credit card" | "Home loan" | "Personal loan" | "Vehicle loan" | "Gold loan" | "Education loan" | "Consumer loan" | "Business loan" | "Other account";
  closed: boolean;
  /** Null when the report does not say. */
  balance: number | null;
  limit: number | null;
  overdue: number | null;
  lateMonths: number;
}

export interface Finding {
  issue: string;
  account: string;
  urgency: "High" | "Medium";
  title: string;
  detail: string;
  confirmed: boolean;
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

export interface PlanExplanation {
  language: "en" | "hi";
  /** One text per action, in the same order. */
  steps: string[];
}

export interface ActionPlan {
  cycle: { today: string; reportingDate: string; payBy: string; daysLeft: number; monthDates: string[] };
  actions: Action[];
  split: {
    needed: number;
    budget: number;
    payments: { cardIndex: number | null; name: string; amount: number; usedBefore: number | null; usedAfter: number | null }[];
    leftover: number;
    shortfall: number;
    utilisationNow: number;
    utilisationAfter: number;
  };
}

export interface Letter {
  subject: string;
  body: string;
}
