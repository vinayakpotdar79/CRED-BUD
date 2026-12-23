import { cn } from "@/lib/utils";

/** A credit score meter with the needle in the green. Same drawing as `src/app/icon.svg`. */
export function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="9" className={light ? "fill-white/10" : "fill-pine"} />
        <g fill="none" strokeWidth="4.5">
          <path d="M6 21a10 10 0 0 1 4.12-8.09" className="stroke-coral" />
          <path d="M11.46 12.09a10 10 0 0 1 9.08 0" className="stroke-amber" />
          <path d="M21.88 12.91A10 10 0 0 1 26 21" className="stroke-leaf-bright" />
        </g>
        <path d="M16 21l5-4.2" className="stroke-white" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="16" cy="21" r="2.8" className="fill-white" />
      </svg>
      <span className={cn(light && "text-white")}>CRED-BUD</span>
    </span>
  );
}
