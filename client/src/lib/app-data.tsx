"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { startTracking, track } from "./analytics";
import { api } from "./api";
import type { Account, Numbers, Own, Persona } from "./types";

const SAVE_DELAY_MS = 600;
const DEFAULT_SAMPLE = "ananya";

/** The person on screen: the visitor, or one of the samples. */
export interface Active extends Own {
  kind: "sample" | "own";
  id: string;
  name: string;
}

interface AppData {
  status: "loading" | "ready" | "error";
  email: string | null;
  hasOwn: boolean;
  /** Goes up on every save. Next.js keeps visited screens alive, so forms use it to start fresh. */
  saves: number;
  personas: Persona[];
  active: Active | null;
  reload: () => Promise<void>;
  pickSample: (id: string) => void;
  showOwn: () => void;
  saveNumbers: (numbers: Numbers) => Promise<void>;
  setBudget: (budget: number | null) => void;
  setDone: (actionId: string, done: boolean) => void;
}

const Context = createContext<AppData | null>(null);

export function useAppData(): AppData {
  const value = use(Context);
  if (!value) throw new Error("useAppData needs AppDataProvider");
  return value;
}

type SampleEdits = Record<string, { done: string[]; budget: number | null }>;

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AppData["status"]>("loading");
  const [account, setAccount] = useState<Account>({ email: null, own: null });
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [sampleId, setSampleId] = useState<string | null>(null);
  const [edits, setEdits] = useState<SampleEdits>({});
  const [saves, setSaves] = useState(0);
  const budgetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const reload = useCallback(async () => {
    try {
      const [me, samples] = await Promise.all([api<Account>("/api/me"), api<Persona[]>("/api/personas")]);
      setAccount(me);
      setPersonas(samples);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    startTracking();
    // The first load. State changes only after the server answers.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const active = useMemo<Active | null>(() => {
    if (account.own && sampleId === null) return { ...account.own, kind: "own", id: "own", name: "You" };
    const persona = personas.find((p) => p.id === (sampleId ?? DEFAULT_SAMPLE));
    if (!persona) return null;
    return { ...persona, ...(edits[persona.id] ?? { done: [], budget: null }), kind: "sample" };
  }, [account.own, sampleId, personas, edits]);

  /** Shows the change at once. Samples stay in memory, own numbers go to the server. */
  function change(patch: Partial<Pick<Own, "done" | "budget">>) {
    if (!active) return;
    if (active.kind === "own") setAccount((a) => (a.own ? { ...a, own: { ...a.own, ...patch } } : a));
    else setEdits((e) => ({ ...e, [active.id]: { done: active.done, budget: active.budget, ...patch } }));
  }

  async function save(path: string, body: unknown) {
    try {
      await api(path, { method: "PUT", body });
    } catch (error) {
      toast.error(`Not saved. ${(error as Error).message}`);
      void reload();
    }
  }

  const value: AppData = {
    status,
    email: account.email,
    hasOwn: account.own !== null,
    saves,
    personas,
    active,
    reload,
    pickSample(id) {
      setSampleId(id);
      track("sample_opened", { sample: id });
    },
    showOwn: () => setSampleId(null),
    async saveNumbers(numbers) {
      clearTimeout(budgetTimer.current);
      const first = account.own === null;
      setAccount(await api<Account>("/api/me/numbers", { method: "PUT", body: numbers }));
      setSampleId(null);
      setSaves((n) => n + 1);
      track("numbers_saved", { first_time: first });
    },
    setBudget(budget) {
      if (!active) return;
      change({ budget });
      clearTimeout(budgetTimer.current);
      const { kind } = active;
      budgetTimer.current = setTimeout(() => {
        if (kind === "own") void save("/api/me/budget", { budget });
        track("budget_set", { kind });
      }, SAVE_DELAY_MS);
    },
    setDone(actionId, done) {
      if (!active) return;
      change({ done: done ? [...active.done, actionId] : active.done.filter((id) => id !== actionId) });
      if (active.kind === "own") void save(`/api/me/actions/${actionId}`, { done });
      // Card positions are not useful, only the type of step.
      if (done) track("step_done", { kind: active.kind, step: actionId.replace(/-\d+$/, "") });
    },
  };

  return <Context value={value}>{children}</Context>;
}
