import { shortDate } from "@/lib/format";
import type { ActionPlan } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The month as a row of days, with bureau reporting dates and the pay-by day marked. */
export function CycleStrip({ cycle }: { cycle: ActionPlan["cycle"] }) {
  const month = cycle.reportingDate.slice(0, 8);
  const lastDay = Number(cycle.monthDates.at(-1)!.slice(8));

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <h2 className="text-4xl font-bold sm:text-6xl">
          Pay by <span className="text-marigold">{shortDate(cycle.payBy)}</span>
        </h2>
        <p className="rounded-full bg-marigold px-4 py-1 font-semibold text-ink">
          {cycle.daysLeft === 0 ? "Pay today" : `${cycle.daysLeft} ${cycle.daysLeft === 1 ? "day" : "days"} left`}
        </p>
      </div>
      <p className="mt-2 text-white/70">
        Lenders next report to credit bureaus as on {shortDate(cycle.reportingDate)}. We leave two days for your payment to reflect.
      </p>

      <ol aria-hidden className="mt-6 flex h-16 items-end gap-px sm:gap-1">
        {Array.from({ length: lastDay }, (_, i) => {
          const date = `${month}${String(i + 1).padStart(2, "0")}`;
          const reporting = cycle.monthDates.includes(date);
          return (
            <li
              key={date}
              className={cn(
                "flex-1 rounded-full",
                date === cycle.payBy ? "h-16 bg-marigold" : reporting ? "h-11 bg-white" : "h-5 bg-white/25",
                date < cycle.today && "opacity-30",
              )}
            />
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-white/60">Tall white bars are reporting dates. The yellow bar is your pay-by day.</p>
    </div>
  );
}
