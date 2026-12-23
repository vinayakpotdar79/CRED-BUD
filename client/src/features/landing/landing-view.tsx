"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EyeOff, ShieldCheck, Trash2 } from "lucide-react";
import { BudgetPlanner } from "@/features/action-plan/budget-planner";
import { CostStaircase } from "@/features/loan-cost/cost-staircase";
import { useLoanCost } from "@/features/loan-cost/use-loan-cost";
import { AnimatedNumber } from "@/components/shared/animated-number";
import { ApiError, Loading } from "@/components/shared/api-state";
import { MonthCalendar } from "@/components/shared/month-calendar";
import { NumberField, inRange } from "@/components/shared/number-field";
import { ScoreChart } from "@/components/shared/score-chart";
import { ScoreGauge } from "@/components/shared/score-gauge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { onVariant } from "@/lib/analytics";
import { useAppData } from "@/lib/app-data";
import { inr, inrShort } from "@/lib/format";
import type { ActionPlan, Persona } from "@/lib/types";
import { useApi } from "@/lib/use-api";

const PROMISES = [
  { icon: ShieldCheck, title: "Your score is not affected", text: "You type in your score. We never request your report from a bureau." },
  { icon: EyeOff, title: "No PAN, no bank login", text: "We do not ask for account numbers. A credit report you check here is read on your device." },
  { icon: Trash2, title: "Delete it any time", text: "One button removes everything you saved." },
];

const QUESTIONS = [
  { q: "Will my score go up if I follow the plan?", a: "Nobody outside the credit bureaus can promise that, because they do not publish the formula. The plan works on things that commonly matter: paying what is overdue and using less of your card limit." },
  { q: "Why does the payment date matter?", a: "Lenders send your balance to the bureaus as on set days. If you pay after that day, the older and higher balance is what gets reported." },
  { q: "Where do the interest rates come from?", a: "They are illustrative rates for each score level. Your lender also looks at your income, the property and how much you borrow." },
  { q: "What happens to my credit report if I check it here?", a: "It is opened inside your browser and never uploaded. Only lender names, account types, balances and late months are sent to be checked, you see them first, and we do not save them." },
  { q: "Do I need an account?", a: "No. Your numbers are kept for this browser. Add an email later if you want them on another device." },
];

function SectionTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h2 className="text-3xl font-bold text-balance sm:text-5xl">{title}</h2>
      <p className="mt-3 text-lg text-muted-foreground sm:text-xl">{text}</p>
    </div>
  );
}

/** The real planner, calendar and chart, running on a sample person. */
function ProductTour({ sample }: { sample: Persona }) {
  const [budget, setBudget] = useState<number | null>(20_000);
  const { data: plan, error, retry } = useApi<ActionPlan>("/api/action-plan", { ...sample.profile, budget });

  return (
    <>
      <section>
        <SectionTitle title="Have ₹20,000 to spare? See which card gets it." text={`Move the slider and watch the cards. This is ${sample.name}, a sample person.`} />
        {error && <ApiError message={error} onRetry={retry} />}
        {plan ? <BudgetPlanner plan={plan} cards={sample.profile.cards} budget={budget} onChange={setBudget} /> : !error && <Loading className="h-96" />}
      </section>

      <section className="grid items-start gap-x-12 gap-y-16 lg:grid-cols-2">
        <div>
          <SectionTitle title="Pay before lenders report" text="They send your balance on set days. Your plan is timed to the next one." />
          <div className="panel p-5 sm:p-8">{plan ? <MonthCalendar cycle={plan.cycle} /> : <Loading className="h-72" />}</div>
        </div>
        <div>
          <SectionTitle title="See what changed" text="Check in each month. Your score sits next to what else moved." />
          <div className="panel p-5 sm:p-8">
            <ScoreChart timeline={sample.timeline} className="h-80" />
          </div>
        </div>
      </section>
    </>
  );
}

export function LandingView() {
  const router = useRouter();
  const { hasOwn, pickSample, personas } = useAppData();
  const [score, setScore] = useState(728);
  const [amount, setAmount] = useState<number | null>(5_000_000);
  const [years, setYears] = useState<number | null>(20);
  const [headline, setHeadline] = useState("rupees");
  useEffect(() => onVariant("headline-test", setHeadline), []);

  const loan = inRange(amount, 100_000, 100_000_000) ? amount : 5_000_000;
  const tenure = inRange(years, 1, 30) ? years : 20;
  const { cost, error, retry } = useLoanCost(score, loan, tenure);
  const start = (
    <Link href={hasOwn ? "/overview" : "/start"} className={buttonVariants({ size: "xl", className: "h-15 px-8 text-lg" })}>
      {hasOwn ? "Go to my overview" : "Use my own numbers"}
    </Link>
  );

  return (
    <div className="wrap grid gap-24 pb-12 sm:gap-32">
      <section className="grid items-center gap-10 pt-6 lg:grid-cols-[1fr_29rem] lg:gap-14 lg:pt-10">
        <div>
          <h1 className="text-[2.75rem] leading-[1.03] font-bold tracking-[-0.04em] text-balance sm:text-7xl">What is your credit score costing you?</h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground sm:text-xl">
            See it in rupees on your home loan. Then find out where your next payment should go, and by which date.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {start}
            <Button
              variant="outline"
              size="xl"
              className="h-15 px-8 text-lg"
              onClick={() => {
                pickSample("ananya");
                router.push("/overview");
              }}
            >
              See a sample plan
            </Button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-muted-foreground">
            <ShieldCheck className="size-5 shrink-0 text-good" aria-hidden /> Free, about two minutes, no signup and no PAN.
          </p>
        </div>

        <div className="pine-panel rounded-[2rem] p-6 shadow-[0_40px_80px_-40px_rgb(10_47_38/0.7)] sm:p-9">
          <ScoreGauge score={score} className="max-w-72" />
          <Slider
            aria-label="Credit score to try"
            min={300}
            max={900}
            value={[score]}
            onValueChange={(value) => setScore(Array.isArray(value) ? value[0]! : (value as number))}
            className="big-slider mt-3 [&_[data-slot=slider-range]]:bg-leaf-bright [&_[data-slot=slider-thumb]]:border-leaf"
          />
          <p className="text-center text-white/75">Drag to your score</p>
          <div className="mt-6 min-h-36 border-t border-white/15 pt-6 text-center" aria-live="polite">
            {!cost ? (
              <p className="py-6 text-white/75">{error ? "The calculator is not available right now." : "Working it out…"}</p>
            ) : headline === "gap" && score < cost.best.min ? (
              <>
                <p className="text-6xl font-bold tracking-tight text-coral-bright tabular-nums">{cost.best.min - score} points</p>
                <p className="mt-2 text-white/80">below the band that usually gets the lowest home loan rate</p>
              </>
            ) : (
              <>
                <p className={`text-6xl font-bold tracking-tight tabular-nums ${cost.extra > 0 ? "text-coral-bright" : "text-leaf-bright"}`}>
                  <AnimatedNumber value={cost.extra} format={inrShort} />
                </p>
                <p className="mt-2 text-white/80">
                  extra interest on a {inrShort(loan)} loan over {tenure} years, against a score of {cost.best.min}+
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <section>
        <SectionTitle title="Every step up costs you less" text="Extra interest you could pay at each score level. Tap a step to try it." />
        <div className="panel p-5 sm:p-10">
          <div className="mb-8 grid max-w-md grid-cols-[2fr_1fr] items-start gap-3">
            <NumberField label="Loan amount" money value={amount} min={100_000} max={100_000_000} onChange={setAmount} />
            <NumberField label="Years left" value={years} min={1} max={30} onChange={setYears} />
          </div>
          {error && <ApiError message={error} onRetry={retry} />}
          {cost ? (
            <>
              <CostStaircase bands={cost.bands} activeId={cost.current.id} onPick={setScore} height={260} />
              <p className="mt-8 border-t pt-6 text-lg">
                At {score}: likely rate <strong>{cost.current.rate.toFixed(2)}%</strong>, EMI <strong>{inr(cost.current.emi)}</strong>. <span className="text-muted-foreground">{cost.note}</span>
              </p>
            </>
          ) : (
            !error && <Loading className="h-72" />
          )}
        </div>
      </section>

      {personas[0] && <ProductTour sample={personas[0]} />}

      <section className="pine-panel rounded-[2rem] p-6 sm:p-12">
        <h2 className="text-3xl font-bold sm:text-5xl">Safe to try</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon className="size-9 text-leaf-bright" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-4 text-xl font-semibold">{title}</h3>
              <p className="mt-1 text-white/80">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-3xl font-bold text-balance sm:text-5xl">Good questions to ask</h2>
          <p className="mt-3 mb-8 text-lg text-muted-foreground">Still deciding? Start with a guess of your score. You can change it later.</p>
          {start}
        </div>
        <div className="divide-y border-y">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold sm:text-xl">
                {q}
                <span aria-hidden className="text-3xl leading-none font-light text-primary transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-prose text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
