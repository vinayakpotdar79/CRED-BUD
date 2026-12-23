"use client";

import Link from "next/link";
import { createElement } from "react";
import { STATUS, factorIcon, worstFirst } from "./factor-look";
import { ApiError, Loading } from "@/components/shared/api-state";
import { AppPage, PageTitle } from "@/components/shared/app-page";
import { CardLineNote, PaymentCard } from "@/components/shared/payment-card";
import { ScoreGauge } from "@/components/shared/score-gauge";
import { buttonVariants } from "@/components/ui/button";
import type { Active } from "@/lib/app-data";
import type { CreditHealth, Factor } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const LEVEL = { High: 3, Medium: 2, Low: 1 };

function FactorCard({ factor }: { factor: Factor }) {
  const { label, icon: Icon, tint } = STATUS[factor.status];
  return (
    <li className="flex gap-4 py-5 first:pt-0 last:pb-0 sm:gap-5">
      <span className={cn("grid size-13 shrink-0 place-items-center rounded-2xl", tint)}>{createElement(factorIcon(factor.id), { className: "size-6", "aria-hidden": true })}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h3 className="font-medium text-muted-foreground">{factor.label}</h3>
          <span className={cn("flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold", tint)}>
            <Icon className="size-4" aria-hidden /> {label}
          </span>
        </div>
        <p className="text-2xl font-bold tabular-nums">{factor.value}</p>
        <p className="mt-1 text-muted-foreground">{factor.meaning}</p>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <span className="flex gap-1" aria-hidden>
            {[1, 2, 3].map((n) => (
              <span key={n} className={cn("h-1.5 w-6 rounded-full", n <= LEVEL[factor.influence] ? "bg-pine" : "bg-border")} />
            ))}
          </span>
          {factor.influence} influence on your score
        </p>
      </div>
    </li>
  );
}

function Health({ active }: { active: Active }) {
  const { profile } = active;
  const { data, error, retry } = useApi<CreditHealth>("/api/credit-health", profile);
  const count = (status: Factor["status"]) => data?.factors.filter((f) => f.status === status).length ?? 0;

  return (
    <>
      <PageTitle title="What is holding your score back?" lead="Five things shape most of it. The ones that need work come first.">
        <Link href="/plan" className={buttonVariants({ size: "xl" })}>
          See what to do about it
        </Link>
      </PageTitle>
      {error && <ApiError message={error} onRetry={retry} />}
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_24rem]">
        {data ? (
          <ul className="panel divide-y p-5 sm:p-8">
            {worstFirst(data.factors).map((factor) => (
              <FactorCard key={factor.id} factor={factor} />
            ))}
          </ul>
        ) : (
          !error && <Loading className="h-[60vh]" />
        )}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
          <section className="pine-panel rounded-3xl p-6">
            <ScoreGauge score={profile.score} className="max-w-60" />
            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-white/15 pt-5 text-center">
              {(["fix", "watch", "good"] as const).map((status) => (
                <div key={status} className="flex flex-col-reverse">
                  <dt className="text-sm text-white/75">{status === "fix" ? "to fix" : status === "watch" ? "to watch" : "good"}</dt>
                  <dd className="text-3xl font-bold tabular-nums">{count(status)}</dd>
                </div>
              ))}
            </dl>
          </section>
          {profile.cards.length > 0 && (
            <section className="panel grid content-start gap-4 p-6">
              <h2 className="text-xl font-bold">Your cards</h2>
              {profile.cards.map((card, i) => (
                <PaymentCard key={i} index={i} {...card} />
              ))}
              <CardLineNote />
            </section>
          )}
        </div>
      </div>
    </>
  );
}

export const HealthView = () => <AppPage>{(active) => <Health key={active.id} active={active} />}</AppPage>;
