"use client";

import Link from "next/link";
import { createElement } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { STATUS, factorIcon, worstFirst } from "@/features/credit-health/factor-look";
import { CostStaircase } from "@/features/loan-cost/cost-staircase";
import { useLoanCost } from "@/features/loan-cost/use-loan-cost";
import { AnimatedNumber } from "@/components/shared/animated-number";
import { ApiError, Loading } from "@/components/shared/api-state";
import { AppPage, PageTitle } from "@/components/shared/app-page";
import { PaymentCard } from "@/components/shared/payment-card";
import { ScoreChart } from "@/components/shared/score-chart";
import { ScoreGauge } from "@/components/shared/score-gauge";
import { buttonVariants } from "@/components/ui/button";
import type { Active } from "@/lib/app-data";
import { ASK_FROM_SCORE } from "@/lib/constants";
import { inr, inrShort, shortDate } from "@/lib/format";
import type { ActionPlan, CreditHealth } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

function Panel({ title, href, link, className, children }: { title: string; href?: string; link?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("panel flex flex-col p-5 sm:p-7", className)}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        {href && (
          <Link href={href} className="flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline">
            {link} <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** A torn-off calendar page for the pay-by date. */
function DateTile({ iso }: { iso: string }) {
  const [day, month] = shortDate(iso).split(" ");
  return (
    <div className="w-20 shrink-0 overflow-hidden rounded-2xl border text-center" aria-hidden>
      <p className="bg-coral-deep py-1 text-sm font-semibold text-white">{month}</p>
      <p className="py-1.5 text-4xl font-bold tabular-nums">{day}</p>
    </div>
  );
}

function NextStep({ plan, done, budget }: { plan: ActionPlan; done: string[]; budget: number | null }) {
  const next = plan.actions.find((a) => !done.includes(a.id));
  const doneCount = plan.actions.filter((a) => done.includes(a.id)).length;

  if (!next) {
    return (
      <section className="flex flex-col items-start justify-center rounded-3xl bg-leaf-soft p-6 sm:p-8">
        <CircleCheck className="size-10 text-good" aria-hidden />
        <h2 className="mt-4 text-3xl font-bold">All steps done</h2>
        <p className="mt-2 text-lg">Lenders report on {shortDate(plan.cycle.reportingDate)}. Look up your score a few days later and enter it here.</p>
        <Link href="/start" className={buttonVariants({ size: "xl", className: "mt-6" })}>
          Update my numbers
        </Link>
      </section>
    );
  }
  return (
    <section className="panel flex flex-col p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <DateTile iso={plan.cycle.payBy} />
        <div>
          <h2 className="text-xl font-bold">Do this next</h2>
          <p className="font-medium text-coral-deep">{next.when}</p>
        </div>
      </div>
      <p className="mt-6 text-3xl font-bold tracking-[-0.025em] text-balance">{next.title}</p>
      <p className="mt-2 text-lg text-muted-foreground">{next.why}</p>
      <div className="mt-auto pt-6">
        <Link href="/plan" className={buttonVariants({ size: "xl", className: "w-full" })}>
          {budget === null && plan.split.needed > 0 ? "I can pay less than this" : "Open my plan"}
        </Link>
        <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex flex-1 gap-1.5" aria-hidden>
            {plan.actions.map((a, i) => (
              <span key={a.id} className={cn("h-1.5 flex-1 rounded-full", i < doneCount ? "bg-leaf" : "bg-border")} />
            ))}
          </span>
          {doneCount} of {plan.actions.length} steps done
        </div>
        {budget !== null && plan.split.needed > 0 && <p className="mt-2 text-sm text-muted-foreground">Based on the {inr(budget)} you said you can pay.</p>}
      </div>
    </section>
  );
}

function Overview({ active }: { active: Active }) {
  const { profile, budget, done, loanAmount, tenureYears, timeline, kind, name } = active;
  const { cost, error: costError, retry: retryCost } = useLoanCost(profile.score, loanAmount, tenureYears);
  const { data: plan, error, retry } = useApi<ActionPlan>("/api/action-plan", { ...profile, budget });
  const { data: health } = useApi<CreditHealth>("/api/credit-health", profile);
  const issues = health && worstFirst(health.factors).filter((f) => f.status !== "good");

  return (
    <>
      <PageTitle title={kind === "own" ? "Your overview" : `${name}'s overview`} />
      {error && <ApiError message={error} onRetry={retry} />}
      {costError && <ApiError message={costError} onRetry={retryCost} />}

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="pine-panel grid items-center gap-7 rounded-3xl p-6 sm:grid-cols-[13rem_1fr] sm:p-7 2xl:grid-cols-[16rem_1fr] 2xl:gap-10 xl:col-span-7">
          <ScoreGauge score={profile.score} />
          {cost && (
            <div aria-live="polite">
              {cost.extra > 0 ? (
                <>
                  <p className="text-lg text-white/80">This score could cost you</p>
                  <p className="text-5xl font-bold tracking-tight whitespace-nowrap text-coral-bright tabular-nums 2xl:text-6xl">
                    <AnimatedNumber value={cost.extra} format={inrShort} />
                  </p>
                  <p className="mt-1 text-white/80">
                    extra interest on a {inrShort(loanAmount)} home loan over {tenureYears} years
                  </p>
                </>
              ) : (
                <>
                  <p className="text-lg text-white/80">You are in the best band. Likely rate</p>
                  <p className="text-5xl font-bold tracking-tight text-leaf-bright tabular-nums sm:text-6xl">{cost.current.rate.toFixed(2)}%</p>
                  <p className="mt-1 text-white/80">Check that your own loan is close to it.</p>
                </>
              )}
              {cost.next && (
                <p className="mt-6 rounded-2xl bg-white/10 p-4">
                  Reaching {cost.next.min} could save <strong className="block text-2xl text-leaf-bright">{inrShort(cost.saving)}</strong>
                </p>
              )}
            </div>
          )}
        </section>

        <div className="grid xl:col-span-5">{plan ? <NextStep plan={plan} done={done} budget={budget} /> : !error && <Loading className="h-full min-h-72" />}</div>

        <Panel title="Your cards" href="/plan" link="Plan a payment" className="xl:col-span-7">
          {profile.cards.length === 0 ? (
            <p className="text-muted-foreground">No cards added.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.cards.map((card, i) => (
                <PaymentCard key={i} index={i} {...card} />
              ))}
            </div>
          )}
        </Panel>

        <Panel title="What is holding it back" href="/health" link="See all five" className="xl:col-span-5">
          {!issues ? (
            <Loading className="h-28" />
          ) : issues.length === 0 ? (
            <p className="text-lg text-muted-foreground">Nothing stands out. Keep paying on time.</p>
          ) : (
            <ul className="grid gap-4">
              {issues.slice(0, 4).map((f) => (
                <li key={f.id} className="flex items-center gap-4">
                  <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", STATUS[f.status].tint)}>{createElement(factorIcon(f.id), { className: "size-5", "aria-hidden": true })}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted-foreground">{f.label}</p>
                    <p className="text-lg font-semibold">{f.value}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-3 py-1 text-sm font-semibold", STATUS[f.status].tint)}>{STATUS[f.status].label}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="What each score level costs" className="xl:col-span-7">
          {cost ? <CostStaircase bands={cost.bands} activeId={cost.current.id} height={170} /> : <Loading className="h-56" />}
          <p className="mt-4 text-sm text-muted-foreground">Extra interest against the best band. Illustrative rates.</p>
        </Panel>

        <div className="grid content-start gap-6 xl:col-span-5">
          <Panel title="Your score over time" href="/progress" link="See progress">
            {timeline.length > 1 ? (
              <ScoreChart timeline={timeline} className="h-44" />
            ) : (
              <p className="text-muted-foreground">
                {timeline[0] && `First check-in: ${timeline[0].score} on ${shortDate(timeline[0].day)}. `}
                Your chart starts with the next one.
              </p>
            )}
          </Panel>
          {profile.score >= ASK_FROM_SCORE && (
            <section className="rounded-3xl bg-leaf-soft p-6">
              <h2 className="text-xl font-bold">Ask for a lower rate</h2>
              <p className="mt-1">A score of {profile.score} gives you a fair case. If your loan is dearer than {cost ? `${cost.current.rate.toFixed(2)}%` : "current offers"}, write to your lender.</p>
              <Link href="/letters" className={buttonVariants({ size: "xl", className: "mt-4" })}>
                Write the letter
              </Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

export const OverviewView = () => <AppPage>{(active) => <Overview key={active.id} active={active} />}</AppPage>;
