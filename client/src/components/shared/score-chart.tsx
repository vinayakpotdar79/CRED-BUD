"use client";

import { ASK_FROM_SCORE } from "@/lib/constants";
import { shortDate } from "@/lib/format";
import type { TimelineEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Score at each check-in. Newest first in, drawn oldest to newest. Needs two or more. */
export function ScoreChart({ timeline, className = "h-64" }: { timeline: TimelineEntry[]; className?: string }) {
  const entries = [...timeline].reverse();
  const scores = entries.map((e) => e.score);
  const nearGoal = Math.max(...scores) >= ASK_FROM_SCORE - 45 && Math.min(...scores) <= ASK_FROM_SCORE + 45;
  const shown = nearGoal ? [...scores, ASK_FROM_SCORE] : scores;
  const room = Math.max(4, (Math.max(...shown) - Math.min(...shown)) * 0.2);
  const low = Math.min(...shown) - room * 1.5;
  const high = Math.max(...shown) + room;
  const times = entries.map((e) => Date.parse(e.day));
  const x = (time: number) => 5 + ((time - times[0]!) / (times.at(-1)! - times[0]! || 1)) * 90;
  const y = (score: number) => 100 - ((score - low) / (high - low)) * 100;
  const points = entries.map((e, i) => ({ ...e, left: x(times[i]!), top: y(e.score) }));
  const line = points.map((p) => `${p.left},${p.top}`).join(" ");

  return (
    <figure data-private className="flex flex-col">
      <div className={cn("relative border-b", className)}>
        {nearGoal && (
          <div className="absolute inset-x-0 border-t-2 border-dashed border-leaf" style={{ top: `${y(ASK_FROM_SCORE)}%` }}>
            <span className="absolute right-0 bottom-1 text-xs font-medium text-good">{ASK_FROM_SCORE}: good time to ask for a lower rate</span>
          </div>
        )}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <polygon points={`${points[0]!.left},100 ${line} ${points.at(-1)!.left},100`} className="fill-leaf/10" />
          <polyline points={line} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul>
          {points.map((p, i) => {
            const last = i === points.length - 1;
            return (
              <li key={p.day} className="absolute -translate-1/2" style={{ left: `${p.left}%`, top: `${p.top}%` }}>
                <button type="button" aria-label={`${shortDate(p.day)}: score ${p.score}, ${p.utilisation}% of card limit used`} className="group grid size-9 place-items-center rounded-full">
                  <span className={cn("rounded-full border-[3px] border-card bg-primary ring-1 ring-primary", last ? "size-5" : "size-3.5")} />
                  <span
                    className={cn(
                      "pointer-events-none absolute top-full z-10 hidden w-max rounded-xl bg-pine px-3 py-2 text-left text-sm text-white group-hover:block group-focus-visible:block",
                      last ? "right-0" : i === 0 ? "left-0" : "",
                    )}
                  >
                    <strong className="block">{p.score}</strong>
                    {p.utilisation}% of card limit used
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-2 flex justify-between text-sm text-muted-foreground" aria-hidden>
        <span>
          {shortDate(entries[0]!.day)}: <strong className="text-foreground">{entries[0]!.score}</strong>
        </span>
        <span>
          {shortDate(entries.at(-1)!.day)}: <strong className="text-foreground">{entries.at(-1)!.score}</strong>
        </span>
      </div>
    </figure>
  );
}
