import { shortDate } from "@/lib/format";
import type { ActionPlan } from "@/lib/types";
import { cn } from "@/lib/utils";

const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The reporting month, with the pay-by day and the days lenders report. */
export function MonthCalendar({ cycle }: { cycle: ActionPlan["cycle"] }) {
  const month = cycle.reportingDate.slice(0, 8);
  const first = new Date(`${month}01T00:00:00Z`);
  const blanks = (first.getUTCDay() + 6) % 7;
  const days = Number(cycle.monthDates.at(-1)!.slice(8));

  return (
    <div>
      <p className="text-lg font-semibold">{monthName.format(first)}</p>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center" role="img" aria-label={`Pay by ${shortDate(cycle.payBy)}. Lenders report on ${cycle.monthDates.map(shortDate).join(", ")}.`}>
        {WEEKDAYS.map((day) => (
          <span key={day} className="pb-1 text-xs text-muted-foreground">
            {day}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = `${month}${String(i + 1).padStart(2, "0")}`;
          const pay = date === cycle.payBy;
          const reports = cycle.monthDates.includes(date);
          return (
            <span
              key={date}
              style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
              className={cn(
                "grid h-10 place-items-center rounded-xl text-sm tabular-nums",
                pay ? "bg-primary text-base font-bold text-white" : reports ? "bg-coral-soft font-bold text-coral-deep" : date < cycle.today ? "text-muted-foreground/60" : "",
                date === cycle.today && !pay && "ring-2 ring-foreground ring-inset",
              )}
            >
              {i + 1}
            </span>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <span className="size-3.5 rounded bg-primary" aria-hidden /> Pay by this day
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3.5 rounded bg-coral/40" aria-hidden /> Lenders report
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3.5 rounded ring-2 ring-foreground ring-inset" aria-hidden /> Today
        </li>
      </ul>
    </div>
  );
}
