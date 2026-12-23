import type { Band } from "@/lib/types";
import { inrShort } from "@/lib/format";
import { cn } from "@/lib/utils";

const RULER_MIN = 600;

/** One step per score band. Column width follows the score range, height the extra interest. */
export function CostStaircase({ bands, activeId, onPick, height = 220 }: { bands: Band[]; activeId: string; onPick?: (score: number) => void; height?: number }) {
  const ordered = [...bands].sort((a, b) => a.min - b.min);
  const best = ordered.at(-1)!.totalInterest;
  const worst = ordered[0]!.totalInterest - best || 1;

  return (
    <ul className="flex items-end gap-1 sm:gap-1.5" aria-label="Extra interest by score band">
      {ordered.map((band) => {
        const extra = band.totalInterest - best;
        const active = band.id === activeId;
        const from = Math.max(band.min, RULER_MIN);
        const label = `${band.label}: ${extra === 0 ? "lowest cost" : `${inrShort(extra)} extra`}`;
        const step = (
          <>
            {active && <span className="mx-auto rounded-full bg-pine px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white sm:px-3 sm:text-xs">You</span>}
            <span className={cn("text-[10px] whitespace-nowrap tabular-nums sm:text-base", active ? "font-bold" : "font-medium text-muted-foreground")}>
              {extra === 0 ? "Lowest" : `+${inrShort(extra).replace(" lakh", "L").replace(" crore", "Cr")}`}
            </span>
            <span
              className={cn(
                "block w-full rounded-t-lg transition-[height,background-color] duration-300",
                extra === 0 ? "bg-leaf" : active ? "bg-coral" : cn("bg-coral/25", onPick && "group-hover:bg-coral/45"),
              )}
              style={{ height: Math.max(12, (extra / worst) * height) }}
            />
            <span className={cn("text-[10px] tabular-nums sm:text-sm", active ? "font-bold" : "text-muted-foreground")}>{from}+</span>
          </>
        );
        const shape = "group flex w-full flex-col justify-end gap-1.5 rounded-lg text-center";
        return (
          <li key={band.id} className="min-w-0" style={{ flexGrow: band.max + 1 - from, flexBasis: 0 }}>
            {onPick ? (
              <button type="button" aria-pressed={active} aria-label={label} onClick={() => onPick(from)} className={cn(shape, "cursor-pointer outline-offset-4")}>
                {step}
              </button>
            ) : (
              <div role="img" aria-label={label} className={shape}>
                {step}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
