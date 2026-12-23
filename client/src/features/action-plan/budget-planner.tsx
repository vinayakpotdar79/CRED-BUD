"use client";

import { ArrowRight } from "lucide-react";
import { NumberField } from "@/components/shared/number-field";
import { CardLineNote, PaymentCard } from "@/components/shared/payment-card";
import { Slider } from "@/components/ui/slider";
import { TARGET_USED_PERCENT } from "@/lib/constants";
import { inr, shortDate } from "@/lib/format";
import type { ActionPlan, Card } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_BUDGET = 100_000_000;
const QUICK = [5_000, 10_000, 20_000, 50_000];

interface Props {
  plan: ActionPlan;
  cards: Card[];
  budget: number | null;
  onChange: (budget: number | null) => void;
}

/** "I can pay this much. Where should it go?" Cards drain as the amount goes up. */
export function BudgetPlanner({ plan, cards, budget, onChange }: Props) {
  const { split, cycle } = plan;

  if (split.needed === 0) {
    return (
      <section className="panel p-6 sm:p-8">
        <h2 className="text-2xl font-bold">No extra payment needed</h2>
        <p className="mt-1 text-lg text-muted-foreground">Nothing is overdue and every card is within {TARGET_USED_PERCENT}% of its limit. Keep paying your bills in full.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => (
            <PaymentCard key={i} index={i} {...card} />
          ))}
        </div>
      </section>
    );
  }

  const amount = budget ?? split.needed;
  const step = split.needed > 20_000 ? 1000 : 100;
  const options = [...QUICK.filter((q) => q < split.needed).map((q) => ({ label: inr(q), value: q as number | null })), { label: `Full ${inr(split.needed)}`, value: null }];
  const overdue = split.payments.find((p) => p.cardIndex === null);

  return (
    <section className="panel overflow-hidden">
      <div className="grid gap-x-10 gap-y-6 p-5 sm:p-8 md:grid-cols-[minmax(0,17rem)_1fr] md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-balance">How much can you pay by {shortDate(cycle.payBy)}?</h2>
          <p className="mt-1 text-muted-foreground">On top of the minimum due on every card.</p>
        </div>
        <div className="grid gap-4">
          <NumberField label="Amount I can pay" money value={amount} min={0} max={MAX_BUDGET} className="h-16 text-3xl font-bold md:text-3xl" onChange={(value) => onChange(Math.min(value ?? 0, MAX_BUDGET))} />
          <Slider
            aria-label="Amount to pay"
            min={0}
            max={Math.ceil(split.needed / step) * step}
            step={step}
            value={[Math.min(amount, split.needed)]}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0]! : (value as number);
              onChange(next >= split.needed ? null : next);
            }}
            className="big-slider"
          />
          <div role="group" aria-label="Quick amounts" className="flex flex-wrap gap-2">
            {options.map(({ label, value }) => (
              <button
                key={label}
                type="button"
                aria-pressed={budget === value}
                onClick={() => onChange(value)}
                className={cn("h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors", budget === value ? "border-pine bg-pine text-white" : "border-input hover:border-primary hover:bg-leaf-soft")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t bg-muted/60 p-5 sm:p-8" aria-live="polite">
        <h3 className="text-2xl font-bold">Where it should go</h3>

        {overdue && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-coral-soft p-5">
            <div>
              <p className="text-lg font-semibold">{overdue.name}</p>
              <p className="text-sm">Late amounts hurt the most, so they come first.</p>
            </div>
            <p className="text-2xl font-bold tabular-nums">Pay {inr(overdue.amount)}</p>
          </div>
        )}

        <div className={cn("mt-5 grid items-start gap-5", cards.length === 1 ? "md:grid-cols-[20rem_1fr]" : "lg:grid-cols-[1fr_17rem]")}>
        <ul className={cn("grid gap-5", cards.length > 1 && "sm:grid-cols-2")}>
          {cards.map((card, i) => {
            const payment = split.payments.find((p) => p.cardIndex === i);
            return (
              <li key={i}>
                <PaymentCard index={i} {...card} usedAfter={payment?.usedAfter} />
                {payment ? (
                  <div className="mt-3">
                    <p className="text-2xl font-bold tabular-nums">Pay {inr(payment.amount)}</p>
                    <p className="text-muted-foreground">
                      From {payment.usedBefore}% to {payment.usedAfter}% of the limit used
                    </p>
                  </div>
                ) : (
                  <div className="mt-3">
                    <p className="text-lg font-semibold">Minimum due only</p>
                    <p className="text-muted-foreground">{card.balance / card.limit <= TARGET_USED_PERCENT / 100 ? "Already in good shape." : "Its turn comes later."}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

          <div className="pine-panel rounded-2xl p-6">
            <p className="text-white/80">Total card limit used</p>
            <p className="mt-1 flex items-center gap-3 text-4xl font-bold tracking-tight tabular-nums">
              {split.utilisationNow}%
              <ArrowRight className="size-6 text-white/60" role="img" aria-label="to" />
              <span className={split.utilisationAfter < split.utilisationNow ? "text-leaf-bright" : undefined}>{split.utilisationAfter}%</span>
            </p>
            {split.shortfall > 0 && (
              <p className="mt-5 border-t border-white/15 pt-5">
                <strong>{inr(split.shortfall)}</strong> is left for later months. Come back after {shortDate(cycle.reportingDate)} for the next step.
              </p>
            )}
            {split.leftover > 0 && (
              <p className="mt-5 border-t border-white/15 pt-5">
                You have <strong>{inr(split.leftover)}</strong> left over. This plan does not need it.
              </p>
            )}
            {split.shortfall === 0 && split.leftover === 0 && <p className="mt-5 border-t border-white/15 pt-5">Every card ends at {TARGET_USED_PERCENT}% or lower.</p>}
          </div>
        </div>

        <div className="mt-6 grid gap-1.5">
          {split.payments.some((p) => p.cardIndex !== null) && <p className="text-sm text-muted-foreground">The striped part is what this payment clears.</p>}
          <CardLineNote />
          <p className="text-sm text-muted-foreground">
            Our rule: overdue first, then your most-used card down to {TARGET_USED_PERCENT}%, then the next one. If another card charges far more interest, paying that first may save more.
          </p>
        </div>
      </div>
    </section>
  );
}
