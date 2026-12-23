"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { AppPage, PageTitle } from "@/components/shared/app-page";
import { ScoreChart } from "@/components/shared/score-chart";
import { buttonVariants } from "@/components/ui/button";
import type { Active } from "@/lib/app-data";
import { inr, shortDate } from "@/lib/format";
import type { ActionPlan, TimelineEntry } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const FIELD = {
  utilisation: { label: "Card limit used", format: (n: number) => `${n}%` },
  cardBalance: { label: "Card balances", format: inr },
  overdueAmount: { label: "Overdue", format: inr },
  missedPayments: { label: "Missed payments", format: String },
  enquiries: { label: "Recent applications", format: String },
};

function Entry({ entry }: { entry: TimelineEntry }) {
  const { scoreChange, changes } = entry;
  return (
    <li className="grid gap-5 py-6 first:pt-0 last:pb-0 md:grid-cols-[10rem_1fr]">
      <div>
        <p className="text-muted-foreground">{shortDate(entry.day)}</p>
        <p className="text-4xl font-bold tracking-tight tabular-nums">{entry.score}</p>
        {scoreChange !== null && (
          <p className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold", scoreChange > 0 ? "bg-leaf-soft text-good" : scoreChange < 0 ? "bg-coral-soft text-coral-deep" : "bg-muted")}>
            {scoreChange > 0 && <ArrowUp className="size-4" aria-hidden />}
            {scoreChange < 0 && <ArrowDown className="size-4" aria-hidden />}
            {scoreChange === 0 ? "No change" : `${scoreChange > 0 ? "Up" : "Down"} ${Math.abs(scoreChange)}`}
          </p>
        )}
      </div>
      {scoreChange === null ? (
        <p className="self-center text-muted-foreground">First check-in. {entry.utilisation}% of card limit used.</p>
      ) : changes.length === 0 ? (
        <p className="self-center text-muted-foreground">None of the numbers you track changed, so we can&apos;t say what moved the score.</p>
      ) : (
        <div>
          <p className="font-semibold">Also changed since last time</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {changes.map(({ field, from, to, better }) => (
              <li key={field} className="rounded-2xl bg-muted/70 p-4">
                <p className="text-sm text-muted-foreground">{FIELD[field].label}</p>
                <p className="font-semibold tabular-nums">
                  {FIELD[field].format(from)} to {FIELD[field].format(to)}
                </p>
                <p className={cn("text-sm font-semibold", better ? "text-good" : "text-coral-deep")}>{better ? "Better" : "Worse"}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

function Progress({ active }: { active: Active }) {
  const { timeline, kind } = active;
  const { data: cycle } = useApi<ActionPlan["cycle"]>("/api/reporting-cycle");
  const change = timeline.length > 1 ? timeline[0]!.score - timeline.at(-1)!.score : null;

  return (
    <>
      <PageTitle
        title={change === null ? "Your progress starts here" : change === 0 ? "Holding steady" : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} since ${shortDate(timeline.at(-1)!.day)}`}
        lead="Check in when your score updates. You will see what else changed at the same time."
      >
        {kind === "own" && (
          <Link href="/start" className={buttonVariants({ size: "xl" })}>
            Check in with new numbers
          </Link>
        )}
      </PageTitle>

      <div className="grid gap-6">
        {change !== null ? (
          <section className="panel p-5 sm:p-8">
            <h2 className="mb-6 text-xl font-bold">Score at each check-in</h2>
            <ScoreChart timeline={timeline} className="h-72" />
          </section>
        ) : (
          <section className="pine-panel rounded-3xl p-6 sm:p-10">
            <h2 className="text-2xl font-bold">Your first point is saved</h2>
            <p className="mt-2 max-w-xl text-lg text-white/80">
              {cycle ? `Lenders report next on ${shortDate(cycle.reportingDate)}. ` : ""}Look up your score a few days after that and check in. Your chart starts with the second point.
            </p>
          </section>
        )}
        <section className="panel p-5 sm:p-8">
          <h2 className="mb-6 text-xl font-bold">Every check-in</h2>
          <ol className="divide-y">
            {timeline.map((entry) => (
              <Entry key={entry.day} entry={entry} />
            ))}
          </ol>
          <p className="mt-6 border-t pt-5 text-sm text-muted-foreground">Credit bureaus do not publish how scores are worked out. These changes happened around the same time and may not be the cause.</p>
        </section>
      </div>
    </>
  );
}

export const ProgressView = () => <AppPage>{(active) => <Progress key={active.id} active={active} />}</AppPage>;
