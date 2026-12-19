"use client";

import Link from "next/link";
import { CycleStrip } from "./cycle-strip";
import { AnimatedNumber } from "@/components/shared/animated-number";
import { ApiError, Loading } from "@/components/shared/api-state";
import { PageBody, PageHero } from "@/components/shared/page-hero";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { inr } from "@/lib/format";
import { update, useAppState } from "@/lib/profile-store";
import type { ActionPlan } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

/** Below this, a repricing request has little to stand on. */
const ASK_FROM_SCORE = 750;

export function PlanView() {
  const { profile, done } = useAppState();
  const { data, error, retry } = useApi<ActionPlan>("/api/action-plan", profile);
  const completed = data?.actions.filter((a) => done.includes(a.id)).length ?? 0;

  return (
    <>
      <PageHero title="Your plan, in order" lead="Start at the top. The steps that matter most come first.">
        {data && <CycleStrip cycle={data.cycle} />}
      </PageHero>

      <PageBody>
        {error && <ApiError message={error} onRetry={retry} />}
        {!data ? (
          !error && <Loading className="h-96" />
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
            <ol className="grid gap-3">
              {data.actions.map((action, index) => {
                const checked = done.includes(action.id);
                return (
                  <li key={action.id} className="relative flex gap-3 sm:gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "mt-4 grid size-9 shrink-0 place-items-center rounded-full border-2 border-card font-heading font-bold text-white shadow",
                          checked ? "bg-good" : "bg-ink",
                        )}
                      >
                        {index + 1}
                      </span>
                      {index < data.actions.length - 1 && <span className="-mb-3 w-0.5 flex-1 bg-border" aria-hidden />}
                    </div>
                    <div className={cn("panel flex min-w-0 flex-1 gap-4 p-4 sm:p-5", checked && "bg-muted")}>
                      <div className="min-w-0 flex-1">
                        <h3 className={cn("text-lg font-semibold", checked && "text-muted-foreground line-through")}>{action.title}</h3>
                        <p className="text-muted-foreground">{action.why}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Badge variant={action.impact === "High" ? "default" : "secondary"}>{action.impact} impact</Badge>
                          <Badge variant="outline">{action.when}</Badge>
                          <Badge variant="outline">{action.effort}</Badge>
                        </div>
                        {action.link === "dispute" && (
                          <Link
                            href="/act"
                            onClick={() => update({ letterType: "dispute" })}
                            className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4"
                          >
                            Write a dispute letter
                          </Link>
                        )}
                      </div>
                      <Checkbox
                        className="size-6 rounded-md"
                        aria-label={`Mark done: ${action.title}`}
                        checked={checked}
                        onCheckedChange={(value) =>
                          update({ done: value === true ? [...done, action.id] : done.filter((id) => id !== action.id) })
                        }
                      />
                    </div>
                  </li>
                );
              })}
            </ol>

            <aside className="grid gap-4 lg:sticky lg:top-24">
              <div className="panel p-5">
                <p aria-live="polite" className="font-heading text-2xl font-semibold">
                  {completed} of {data.actions.length} done
                </p>
                <div className="mt-3 h-3 rounded-full bg-secondary" aria-hidden>
                  <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${(completed / data.actions.length) * 100}%` }} />
                </div>
              </div>

              {data.summary.paydown > 0 && (
                <div className="panel p-5">
                  <p className="text-muted-foreground">Pay this much on your cards</p>
                  <p className="font-heading text-4xl font-bold tabular-nums">
                    <AnimatedNumber value={data.summary.paydown} format={inr} />
                  </p>
                  <p className="mt-3 text-muted-foreground">Card use goes from</p>
                  <p className="font-heading text-2xl font-semibold tabular-nums">
                    <span className="text-destructive">{data.summary.utilisationNow}%</span> to{" "}
                    <span className="text-good">{data.summary.utilisationAfter}%</span>
                  </p>
                </div>
              )}

              {profile.score >= ASK_FROM_SCORE ? (
                <Link
                  href="/act"
                  onClick={() => update({ letterType: "rate-reduction" })}
                  className={buttonVariants({ className: "h-12 rounded-xl px-6 text-base" })}
                >
                  Ask my lender for a lower rate
                </Link>
              ) : (
                <p className="rounded-2xl bg-secondary p-5">
                  Once your score reaches {ASK_FROM_SCORE}, you will have a stronger case to ask your lender for a lower rate.
                </p>
              )}
            </aside>
          </div>
        )}
      </PageBody>
    </>
  );
}
