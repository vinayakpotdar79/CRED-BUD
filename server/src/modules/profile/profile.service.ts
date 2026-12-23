import { db } from "../../db/client.js";
import { HttpError } from "../../shared/http.js";
import { timeline } from "../check-ins/check-ins.service.js";
import { utilisation } from "../credit-health/credit-health.service.js";
import type { Numbers } from "./profile.schema.js";

export async function getAccount(user: { id: string; email: string | null }) {
  // One joined query: each extra trip to the database adds its full network delay.
  const { profile, completedActions, checkIns } = await db.user.findUniqueOrThrow({
    relationLoadStrategy: "join",
    where: { id: user.id },
    include: {
      profile: { include: { cards: { orderBy: { position: "asc" } } } },
      completedActions: true,
      checkIns: { omit: { id: true, userId: true } },
    },
  });
  if (!profile) return { email: user.email, own: null };

  const { userId: _, loanAmount, tenureYears, budget, cards, ...rest } = profile;
  return {
    email: user.email,
    own: {
      loanAmount,
      tenureYears,
      budget,
      profile: { ...rest, cards: cards.map(({ name, limit, balance }) => ({ name, limit, balance })) },
      done: completedActions.map((c) => c.actionId),
      timeline: timeline(checkIns),
    },
  };
}

/** Saves the numbers and records them as that day's check-in. The plan restarts, so ticks are cleared. */
export async function saveNumbers(userId: string, { cards, ...numbers }: Numbers, day: string) {
  const rows = cards.map((card, position) => ({ ...card, position }));
  const snapshot = {
    score: numbers.score,
    utilisation: utilisation(cards),
    cardBalance: cards.reduce((sum, card) => sum + card.balance, 0),
    overdueAmount: numbers.overdueAmount,
    missedPayments: numbers.missedPayments,
    enquiries: numbers.enquiries,
  };

  await db.$transaction([
    db.profile.upsert({
      where: { userId },
      create: { userId, ...numbers, cards: { create: rows } },
      update: { ...numbers, budget: null, cards: { deleteMany: {}, create: rows } },
    }),
    db.checkIn.upsert({ where: { userId_day: { userId, day } }, create: { userId, day, ...snapshot }, update: snapshot }),
    db.completedAction.deleteMany({ where: { userId } }),
  ]);
}

export async function saveBudget(userId: string, budget: number | null) {
  const { count } = await db.profile.updateMany({ where: { userId }, data: { budget } });
  if (count === 0) throw new HttpError(404, "Add your numbers first.");
}

export async function setDone(userId: string, actionId: string, done: boolean) {
  const key = { userId, actionId };
  if (done) await db.completedAction.upsert({ where: { userId_actionId: key }, create: key, update: {} });
  else await db.completedAction.deleteMany({ where: key });
}

/** Cards, check-ins, disputes and sessions go with the user. */
export const deleteAccount = (userId: string) => db.user.deleteMany({ where: { id: userId } });
