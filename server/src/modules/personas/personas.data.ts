import type { Profile } from "../credit-health/credit-health.schema.js";

export interface Persona {
  id: string;
  name: string;
  summary: string;
  loanAmount: number;
  tenureYears: number;
  profile: Profile;
}

/** Made-up people for the demo. No real credit data is used anywhere. */
export const PERSONAS: Persona[] = [
  {
    id: "ananya",
    name: "Ananya",
    summary: "Cards nearly maxed out",
    loanAmount: 5_000_000,
    tenureYears: 20,
    profile: {
      score: 728,
      cards: [
        { name: "HDFC card", limit: 150_000, balance: 118_000 },
        { name: "Axis card", limit: 80_000, balance: 31_000 },
      ],
      missedPayments: 0,
      overdueAmount: 0,
      enquiries: 2,
      oldestAccountYears: 4,
      hasSecuredLoan: true,
    },
  },
  {
    id: "rahul",
    name: "Rahul",
    summary: "Missed payments last year",
    loanAmount: 3_500_000,
    tenureYears: 15,
    profile: {
      score: 668,
      cards: [{ name: "ICICI card", limit: 60_000, balance: 52_000 }],
      missedPayments: 3,
      overdueAmount: 7_400,
      enquiries: 5,
      oldestAccountYears: 2,
      hasSecuredLoan: false,
    },
  },
  {
    id: "meera",
    name: "Meera",
    summary: "Strong score, old loan rate",
    loanAmount: 7_500_000,
    tenureYears: 20,
    profile: {
      score: 806,
      cards: [{ name: "SBI card", limit: 300_000, balance: 42_000 }],
      missedPayments: 0,
      overdueAmount: 0,
      enquiries: 0,
      oldestAccountYears: 9,
      hasSecuredLoan: true,
    },
  },
];
