"use client";

import Link from "next/link";
import { CostStaircase } from "./cost-staircase";
import { NextMoves } from "./next-moves";
import { AnimatedNumber } from "@/components/shared/animated-number";
import { ApiError, Loading } from "@/components/shared/api-state";
import { NumberField } from "@/components/shared/number-field";
import { PageBody, PageHero } from "@/components/shared/page-hero";
import { ScoreGauge } from "@/components/shared/score-gauge";
import { buttonVariants } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { inr, inrShort } from "@/lib/format";
import { update, updateProfile, useAppState } from "@/lib/profile-store";
import type { LoanCost } from "@/lib/types";
import { useApi } from "@/lib/use-api";

export function LoanCostView() {
  const { loanAmount, tenureYears, profile, personaId } = useAppState();
  const { data, error, retry } = useApi<LoanCost>("/api/loan-cost", { loanAmount, tenureYears });
  const { score } = profile;
  const setScore = (value: number) => updateProfile({ score: value });

  const current = data?.bands.find((b) => score >= b.min && score <= b.max);
  const next = current && [...data!.bands].sort((a, b) => a.min - b.min).find((b) => b.min > current.max);
  const best = data?.bands[0];
  const extra = current && best ? current.totalInterest - best.totalInterest : 0;

  const stats = current && [
    { label: "Likely rate", value: `${current.rate.toFixed(2)}%` },
    { label: "Monthly EMI", value: inr(current.emi) },
    { label: next ? `Reach ${next.min} and save` : "You are in the best band", value: next ? inrShort(current.totalInterest - next.totalInterest) : "Keep it" },
  ];

  return (
    <>
      <PageHero
        title="What is your credit score costing you?"
        lead="A lower score usually means a higher home loan rate. Here is the difference in rupees."
        aside={
          <div className="rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur lg:w-96">
            <ScoreGauge score={score} />
            <Slider
              aria-label="Your credit score"
              min={300}
              max={900}
              value={[score]}
              onValueChange={(value) => setScore(Array.isArray(value) ? value[0]! : (value as number))}
              className="py-2 [&_[data-slot=slider-range]]:bg-marigold [&_[data-slot=slider-thumb]]:size-6 [&_[data-slot=slider-thumb]]:border-4 [&_[data-slot=slider-thumb]]:border-marigold [&_[data-slot=slider-track]]:bg-white/20"
            />
            <p className="text-center text-sm text-white/60">Drag to try a different score</p>
          </div>
        }
      >
        {current && best && (
          <div className="mt-8">
            <div aria-live="polite">
              <p className="font-heading text-6xl font-bold text-marigold tabular-nums sm:text-8xl">
                <AnimatedNumber value={extra} format={inrShort} />
              </p>
              <p className="mt-1 max-w-md text-white/70">
                extra interest over {tenureYears} years, compared with a score of {best.min} or more.
              </p>
            </div>
            <dl className="mt-6 grid gap-3 sm:grid-cols-3">
              {stats!.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <dt className="text-sm text-white/60">{stat.label}</dt>
                  <dd className="font-heading text-2xl font-semibold tabular-nums">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <Link href="/health" className={buttonVariants({ className: "mt-6 h-12 rounded-xl px-6 text-base" })}>
              Find what is holding you back
            </Link>
          </div>
        )}
      </PageHero>

      <PageBody>
        {error && <ApiError message={error} onRetry={retry} />}
        {!data || !current ? (
          !error && <Loading className="h-96" />
        ) : (
          <div className="grid gap-6">
            <section className="panel p-5 sm:p-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">The cost staircase</h2>
                  <p className="text-muted-foreground">Extra interest at each score band. Tap a step to try it.</p>
                </div>
                {/* Remounts on profile switch so half-typed drafts are dropped. */}
                <div key={personaId ?? "custom"} className="grid grid-cols-[minmax(0,11rem)_minmax(0,6rem)] items-start gap-3">
                  <NumberField label="Loan amount (₹)" value={loanAmount} min={100_000} max={100_000_000} hint={inrShort(loanAmount)} onChange={(value) => update({ loanAmount: value })} />
                  <NumberField label="Years left" value={tenureYears} min={1} max={30} onChange={(value) => update({ tenureYears: value })} />
                </div>
              </div>
              <CostStaircase bands={data.bands} activeId={current.id} onPick={setScore} />
              <p className="mt-4 text-sm text-muted-foreground">{data.note}</p>
            </section>
            <NextMoves />
          </div>
        )}
      </PageBody>
    </>
  );
}
