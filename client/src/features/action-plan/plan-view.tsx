"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CalendarPlus } from "lucide-react";
import { BudgetPlanner } from "./budget-planner";
import { ExplainPlan } from "./explain-plan";
import { ApiError, Loading } from "@/components/shared/api-state";
import { AppPage, PageTitle } from "@/components/shared/app-page";
import { MonthCalendar } from "@/components/shared/month-calendar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { track } from "@/lib/analytics";
import { useAppData, type Active } from "@/lib/app-data";
import { downloadPayByEvent } from "@/lib/calendar";
import { ASK_FROM_SCORE } from "@/lib/constants";
import { shortDate } from "@/lib/format";
import type { ActionPlan } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const IMPACT = { High: "bg-coral-soft text-coral-deep", Medium: "bg-amber-soft text-watch", Low: "bg-muted text-muted-foreground" };

function Steps({ actions, done, onDone }: { actions: ActionPlan["actions"]; done: string[]; onDone: (id: string, done: boolean) => void }) {
  const completed = actions.filter((a) => done.includes(a.id)).length;
  return (
    <section className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl font-bold">Your steps, most important first</h2>
        <p aria-live="polite" className="font-semibold">
          {completed} of {actions.length} done
        </p>
      </div>
      <div className="mt-4 flex gap-1.5" aria-hidden>
        {actions.map((action, i) => (
          <span key={action.id} className={cn("h-2 flex-1 rounded-full transition-colors", i < completed ? "bg-leaf" : "bg-border")} />
        ))}
      </div>

      <ol className="mt-4 divide-y">
        {actions.map((action) => {
          const checked = done.includes(action.id);
          const titleId = `step-${action.id}`;
          return (
            <li key={action.id} className="flex gap-4 py-5 last:pb-0">
              <Checkbox className="mt-0.5 size-7 rounded-lg [&_svg]:size-5" aria-labelledby={titleId} checked={checked} onCheckedChange={(value) => onDone(action.id, value === true)} />
              <div className="min-w-0 flex-1">
                <h3 id={titleId} className={cn("text-lg font-semibold", checked && "text-muted-foreground line-through")}>
                  {action.title}
                </h3>
                <p className="text-muted-foreground">{action.why}</p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold">
                  <span className={cn("rounded-full px-3 py-1", IMPACT[action.impact])}>{action.impact} impact</span>
                  <span className="rounded-full bg-muted px-3 py-1">{action.when}</span>
                  {action.link === "dispute" && (
                    <Link href="/letters?type=check" className="px-1 text-primary underline underline-offset-4">
                      Check my report
                    </Link>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Plan({ active }: { active: Active }) {
  const { setBudget, setDone } = useAppData();
  const { profile, done, budget, kind } = active;
  const { data, error, retry } = useApi<ActionPlan>("/api/action-plan", { ...profile, budget });
  useEffect(() => track("plan_viewed", { kind }), [kind]);

  return (
    <>
      <PageTitle title="Your plan" lead="Tell us what you can pay. We show which card it should go to, and by when." />
      {error && <ApiError message={error} onRetry={retry} />}
      {!data ? (
        !error && <Loading className="h-[60vh]" />
      ) : (
        <div className="grid gap-6">
          <BudgetPlanner plan={data} cards={profile.cards} budget={budget} onChange={setBudget} />

          <div className="grid items-start gap-6 xl:grid-cols-[1fr_24rem]">
            <div className="grid gap-6">
              <Steps actions={data.actions} done={done} onDone={setDone} />
              <ExplainPlan key={JSON.stringify([profile, budget])} profile={profile} budget={budget} />
            </div>

            <div className="grid gap-6">
              <section className="panel p-5 sm:p-6">
                <h2 className="text-2xl font-bold">
                  Pay by {shortDate(data.cycle.payBy)}
                  <span className="ml-3 rounded-full bg-amber-soft px-3 py-1 align-middle text-sm font-semibold tracking-normal text-watch">
                    {data.cycle.daysLeft === 0 ? "Today" : `${data.cycle.daysLeft} ${data.cycle.daysLeft === 1 ? "day" : "days"} left`}
                  </span>
                </h2>
                <p className="mt-1 mb-5 text-muted-foreground">Lenders report your balance as on {shortDate(data.cycle.reportingDate)}. Two days are kept for the payment to reflect.</p>
                <MonthCalendar cycle={data.cycle} />
                <Button
                  variant="outline"
                  size="xl"
                  className="mt-5 w-full"
                  onClick={() => {
                    downloadPayByEvent(data.cycle.payBy);
                    track("calendar_added", {});
                  }}
                >
                  <CalendarPlus /> Add to my calendar
                </Button>
              </section>

              <section className="rounded-3xl bg-leaf-soft p-6">
                {profile.score >= ASK_FROM_SCORE ? (
                  <>
                    <h2 className="text-xl font-bold">Ask for a lower rate</h2>
                    <p className="mt-1">A score of {profile.score} gives you a fair case with your lender.</p>
                    <Link href="/letters" className={buttonVariants({ size: "xl", className: "mt-4" })}>
                      Write the letter
                    </Link>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-bold">After this: a lower loan rate</h2>
                    <p className="mt-1">From a score of {ASK_FROM_SCORE} you have a stronger case to ask your lender for a lower rate. That is where the real saving is.</p>
                  </>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export const PlanView = () => <AppPage>{(active) => <Plan key={active.id} active={active} />}</AppPage>;
