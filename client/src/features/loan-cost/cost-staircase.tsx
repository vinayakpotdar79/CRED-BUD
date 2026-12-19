import type { Band } from "@/lib/types";
import { inrShort } from "@/lib/format";
import { cn } from "@/lib/utils";

const RULER_MIN = 600;
const BAR_MAX_PX = 170;

/** One step per score band. Column width follows the score range, height the extra interest. */
export function CostStaircase({ bands, activeId, onPick }: { bands: Band[]; activeId: string; onPick: (score: number) => void }) {
  const ordered = [...bands].sort((a, b) => a.min - b.min);
  const best = ordered.at(-1)!.totalInterest;
  const worst = ordered[0]!.totalInterest - best || 1;

  return (
    <ul className="flex items-end gap-1" aria-label="Extra interest by score band">
      {ordered.map((band) => {
        const extra = band.totalInterest - best;
        const active = band.id === activeId;
        const from = Math.max(band.min, RULER_MIN);
        return (
          <li key={band.id} className="min-w-0" style={{ flexGrow: band.max + 1 - from, flexBasis: 0 }}>
            <button
              type="button"
              aria-pressed={active}
              aria-label={`${band.label}: ${extra === 0 ? "lowest cost" : `${inrShort(extra)} extra`}`}
              onClick={() => onPick(from)}
              className="group flex w-full cursor-pointer flex-col justify-end gap-1.5 rounded-lg text-center outline-offset-4"
            >
              <span className={cn("text-[10px] whitespace-nowrap tabular-nums sm:text-sm", active ? "font-bold" : "text-muted-foreground")}>
                {extra === 0 ? "Lowest" : `+${inrShort(extra).replace(" lakh", "L")}`}
              </span>
              <span
                className={cn(
                  "block rounded-t-lg transition-all duration-300",
                  active ? "bg-marigold" : extra === 0 ? "bg-emerald-500" : "bg-secondary group-hover:bg-primary/30",
                )}
                style={{ height: Math.max(10, (extra / worst) * BAR_MAX_PX) }}
              />
              <span className="text-[10px] text-muted-foreground tabular-nums sm:text-xs">{from}+</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
