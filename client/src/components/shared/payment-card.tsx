import { TARGET_USED_PERCENT } from "@/lib/constants";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

const FINISH = ["bg-[#1d3a4f]", "bg-[#43294f]", "bg-[#2b3f3a]", "bg-[#4a3320]"];

interface Props {
  name: string;
  limit: number;
  balance: number;
  /** Share of the limit used after a planned payment. The cleared part is striped. */
  usedAfter?: number | null;
  index?: number;
  className?: string;
}

/** A credit card that is its own meter: colour fills it from the left as the limit is used. */
export function PaymentCard({ name, limit, balance, usedAfter, index = 0, className }: Props) {
  const usedNow = Math.round((balance / limit) * 100);
  const used = usedAfter ?? usedNow;

  return (
    <div data-private className={cn("relative isolate flex aspect-[1.6] w-full flex-col justify-between overflow-hidden rounded-2xl p-4 text-white sm:p-5", FINISH[index % FINISH.length], className)}>
      <div aria-hidden className="absolute inset-0 -z-10">
        {used < usedNow && <div className="cleared absolute inset-y-0 left-0" style={{ width: `${Math.min(usedNow, 100)}%` }} />}
        <div
          className={cn("absolute inset-y-0 left-0 transition-[width] duration-500 ease-out", used > TARGET_USED_PERCENT ? "bg-linear-to-r from-[#8f2d10] to-coral-deep" : "bg-linear-to-r from-[#0b5a40] to-leaf-deep")}
          style={{ width: `${Math.min(used, 100)}%` }}
        />
        <div className="absolute inset-y-0 border-l-2 border-dashed border-white/50" style={{ left: `${TARGET_USED_PERCENT}%` }} />
      </div>
      <div className="flex items-start justify-between gap-3">
        <svg viewBox="0 0 36 26" className="h-6 shrink-0" aria-hidden>
          <rect width="36" height="26" rx="5" fill="#e8c987" />
          <path d="M0 9h12M0 17h12M24 9h12M24 17h12M12 0v26M24 0v26" stroke="#8f6f2f" strokeWidth="1.2" fill="none" />
        </svg>
        <p className="truncate font-semibold">{name || "Your card"}</p>
      </div>
      <div className="text-right">
        <p className="text-4xl font-bold tracking-tight tabular-nums sm:text-[2.75rem] sm:leading-none">{used}%</p>
        <p className="mt-1 text-sm whitespace-nowrap tabular-nums">
          {usedAfter == null ? `${inr(balance)} / ${inr(limit)}` : `of ${inr(limit)} limit`}
        </p>
      </div>
    </div>
  );
}

export const CardLineNote = () => (
  <p className="text-sm text-muted-foreground">Dashed line marks {TARGET_USED_PERCENT}% of the limit. Staying under it is a common rule of thumb.</p>
);
