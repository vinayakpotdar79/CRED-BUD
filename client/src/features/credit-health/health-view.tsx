"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, CircleDot } from "lucide-react";
import { CardUsage } from "./card-usage";
import { ProfileForm } from "./profile-form";
import { ApiError, Loading } from "@/components/shared/api-state";
import { PageBody, PageHero } from "@/components/shared/page-hero";
import { ScoreGauge } from "@/components/shared/score-gauge";
import { buttonVariants } from "@/components/ui/button";
import { useAppState } from "@/lib/profile-store";
import type { CreditHealth, Factor } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const STATUS = {
  fix: { label: "Fix this", icon: CircleAlert, style: "text-destructive", chip: "bg-red-100", order: 0 },
  watch: { label: "Watch", icon: CircleDot, style: "text-watch", chip: "bg-amber-100", order: 1 },
  good: { label: "Good", icon: CircleCheck, style: "text-good", chip: "bg-emerald-100", order: 2 },
} as const;

function FactorRow({ factor }: { factor: Factor }) {
  const { label, icon: Icon, style, chip } = STATUS[factor.status];
  return (
    <li className="flex gap-4 p-4 sm:p-5">
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", chip, style)}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <h3 className="text-lg font-semibold">{factor.label}</h3>
          <span className={cn("rounded-full px-3 py-0.5 text-sm font-semibold", chip, style)}>{label}</span>
        </div>
        <p className="font-medium tabular-nums">{factor.value}</p>
        <p className="text-sm text-muted-foreground">
          {factor.meaning} {factor.influence} influence on your score.
        </p>
      </div>
    </li>
  );
}

export function HealthView() {
  const { profile, personaId } = useAppState();
  const { data, error, retry } = useApi<CreditHealth>("/api/credit-health", profile);
  const factors = data && [...data.factors].sort((a, b) => STATUS[a.status].order - STATUS[b.status].order);

  return (
    <>
      <PageHero
        title="What is holding your score back?"
        lead="Five things shape most of it. The ones that need work are listed first."
        aside={<ScoreGauge score={profile.score} className="lg:w-72" />}
      >
        {factors && (
          <ul className="mt-6 flex flex-wrap gap-3">
            {(["fix", "watch", "good"] as const).map((status) => (
              <li key={status} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3">
                <span className="font-heading text-3xl font-bold tabular-nums">{factors.filter((f) => f.status === status).length}</span>
                <span className="ml-2 text-white/70">{status === "fix" ? "to fix" : status === "watch" ? "to watch" : "looking good"}</span>
              </li>
            ))}
          </ul>
        )}
      </PageHero>

      <PageBody>
        {error && <ApiError message={error} onRetry={retry} />}
        <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="grid gap-6">
            {factors ? (
              <ul className="panel divide-y">
                {factors.map((factor) => (
                  <FactorRow key={factor.id} factor={factor} />
                ))}
              </ul>
            ) : (
              !error && <Loading className="h-96" />
            )}
            <CardUsage cards={profile.cards} />
            <Link href="/plan" className={buttonVariants({ className: "h-12 rounded-xl px-6 text-base sm:justify-self-start" })}>
              Build my plan
            </Link>
          </div>
          {/* Remounts on profile switch so half-typed drafts are dropped. */}
          <ProfileForm key={personaId ?? "custom"} />
        </div>
      </PageBody>
    </>
  );
}
