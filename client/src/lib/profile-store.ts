"use client";

import { useSyncExternalStore } from "react";
import type { Persona, Profile } from "./types";

export interface State {
  personaId: string | null;
  loanAmount: number;
  tenureYears: number;
  profile: Profile;
  done: string[];
  letterType: "rate-reduction" | "dispute";
}

const KEY = "scoretosavings:v1";

const INITIAL: State = {
  personaId: "ananya",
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
  done: [],
  letterType: "rate-reduction",
};

let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (state) return state;
  try {
    const saved = localStorage.getItem(KEY);
    state = saved ? { ...INITIAL, ...JSON.parse(saved) } : INITIAL;
  } catch {
    state = INITIAL;
  }
  return state!;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function update(patch: Partial<State>) {
  state = { ...read(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked. The app still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

/** Editing details by hand means the data no longer belongs to a sample person. */
export function updateProfile(patch: Partial<Profile>) {
  update({ profile: { ...read().profile, ...patch }, personaId: null });
}

export function loadPersona({ id, loanAmount, tenureYears, profile }: Persona) {
  update({ personaId: id, loanAmount, tenureYears, profile, done: [] });
}

export const useAppState = () => useSyncExternalStore(subscribe, read, () => INITIAL);
