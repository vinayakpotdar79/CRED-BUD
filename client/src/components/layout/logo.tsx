import { cn } from "@/lib/utils";

/** Three falling steps: the cost coming down as the score goes up. */
export function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="9" className={light ? "fill-white/10" : "fill-pine"} />
        <rect x="7" y="8" width="5" height="17" rx="1.5" className="fill-coral" />
        <rect x="13.5" y="14" width="5" height="11" rx="1.5" className="fill-amber" />
        <rect x="20" y="20" width="5" height="5" rx="1.5" className="fill-leaf-bright" />
      </svg>
      <span className={cn(light && "text-white")}>ScoreToSavings</span>
    </span>
  );
}
