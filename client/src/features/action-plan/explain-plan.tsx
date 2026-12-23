"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { api } from "@/lib/api";
import type { PlanExplanation, Profile } from "@/lib/types";
import { useApi } from "@/lib/use-api";

const LANGUAGES = [
  { value: "en", label: "Simple English" },
  { value: "hi", label: "हिन्दी" },
] as const;

type Language = (typeof LANGUAGES)[number]["value"];

/** Give it a `key` made from the plan, so an old explanation never sits beside new numbers. */
export function ExplainPlan({ profile, budget }: { profile: Profile; budget: number | null }) {
  const { data: status } = useApi<{ available: boolean }>("/api/explain-plan");
  const [explanation, setExplanation] = useState<PlanExplanation | null>(null);
  const [loading, setLoading] = useState<Language | null>(null);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function explain(language: Language) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(language);
    setError(null);
    try {
      setExplanation(await api<PlanExplanation>("/api/explain-plan", { body: { ...profile, budget, language }, signal: controller.signal }));
      track("plan_explained", { language });
    } catch (reason) {
      if (controller.signal.aborted) return;
      setError((reason as Error).message);
    }
    setLoading(null);
  }

  if (!status?.available) return null;
  return (
    <section className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Explain my plan</h2>
          <p className="mt-1 text-muted-foreground">The same steps, in everyday words.</p>
        </div>
        <div role="group" aria-label="Language" className="flex flex-wrap gap-2">
          {LANGUAGES.map(({ value, label }) => (
            <Button key={value} variant="outline" size="xl" lang={value} disabled={loading !== null} aria-pressed={explanation?.language === value} className="aria-pressed:border-primary aria-pressed:bg-leaf-soft" onClick={() => explain(value)}>
              {loading === value ? <LoaderCircle className="animate-spin" /> : <Sparkles />} {label}
            </Button>
          ))}
        </div>
      </div>

      <div aria-live="polite">
        {loading && <p className="mt-4 text-muted-foreground">Writing your explanation…</p>}
        {error && <p className="mt-4 text-destructive">{error}</p>}
        {explanation && !loading && (
          <ol data-private lang={explanation.language} className="mt-5 grid gap-4 border-t pt-5">
            {explanation.steps.map((text, i) => (
              <li key={i} className="flex gap-4">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-leaf-soft font-semibold text-good">
                  {i + 1}
                </span>
                <p className="max-w-prose text-lg leading-relaxed">{text}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
      <p className="mt-5 text-sm text-muted-foreground">Written by AI. The amounts and dates come from your plan above. Your score, amounts and card names are not sent to the AI.</p>
    </section>
  );
}
