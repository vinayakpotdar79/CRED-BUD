import type { Profile } from "../credit-health/credit-health.schema.js";
import { utilisation } from "../credit-health/credit-health.service.js";

export const TARGET_SHARE = 0.3;

export interface Payment {
  /** Position in the profile's card list, or null for the overdue amount. */
  cardIndex: number | null;
  name: string;
  amount: number;
  usedBefore: number | null;
  usedAfter: number | null;
}

const percent = (balance: number, limit: number) => Math.round((balance / limit) * 100);

/**
 * Splits the money a person has. Overdue comes first, then the most-used card
 * down to 30%, then the next. Without a budget it shows the full amount needed.
 */
export function budgetPlan(profile: Pick<Profile, "cards" | "overdueAmount">, budget?: number | null) {
  const over = profile.cards
    .map((card, index) => ({ card, index, gap: Math.max(0, card.balance - Math.floor(card.limit * TARGET_SHARE)) }))
    .filter(({ gap }) => gap > 0)
    .sort((a, b) => b.card.balance / b.card.limit - a.card.balance / a.card.limit);

  const needed = profile.overdueAmount + over.reduce((sum, { gap }) => sum + gap, 0);
  const available = budget ?? needed;
  let left = available;
  const payments: Payment[] = [];

  const overduePaid = Math.min(left, profile.overdueAmount);
  if (overduePaid > 0) {
    payments.push({ cardIndex: null, name: "Overdue amount", amount: overduePaid, usedBefore: null, usedAfter: null });
    left -= overduePaid;
  }

  const cardsAfter = [...profile.cards];
  for (const { card, index, gap } of over) {
    const amount = Math.min(left, gap);
    if (amount === 0) break;
    left -= amount;
    const balance = card.balance - amount;
    cardsAfter[index] = { ...card, balance };
    payments.push({
      cardIndex: index,
      name: card.name,
      amount,
      usedBefore: percent(card.balance, card.limit),
      usedAfter: percent(balance, card.limit),
    });
  }

  return {
    needed,
    budget: available,
    payments,
    leftover: left,
    shortfall: Math.max(0, needed - available),
    utilisationNow: utilisation(profile.cards),
    utilisationAfter: utilisation(cardsAfter),
  };
}
