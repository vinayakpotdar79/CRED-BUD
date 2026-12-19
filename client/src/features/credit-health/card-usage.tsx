import { inr } from "@/lib/format";
import type { Card } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Each card's balance against its limit, with the 30% line marked. */
export function CardUsage({ cards }: { cards: Card[] }) {
  if (cards.length === 0) return null;

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-xl font-semibold">Card by card</h2>
      <p className="text-sm text-muted-foreground">The dark line marks 30% of the limit.</p>
      <ul className="mt-4 grid gap-4">
        {cards.map((card, index) => {
          const used = Math.round((card.balance / card.limit) * 100);
          return (
            <li key={index}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="font-medium">{card.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {inr(card.balance)} of {inr(card.limit)} ({used}%)
                </span>
              </div>
              <div className="relative mt-1.5 h-3 rounded-full bg-secondary">
                <div
                  className={cn("h-full rounded-full transition-all duration-500", used <= 30 ? "bg-emerald-500" : used <= 50 ? "bg-marigold" : "bg-destructive")}
                  style={{ width: `${Math.min(used, 100)}%` }}
                />
                <div className="absolute -inset-y-1 left-[30%] w-0.5 bg-ink" aria-hidden />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
