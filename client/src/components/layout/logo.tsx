import { cn } from "@/lib/utils";

/** A bud growing out of a credit card. Same drawing as `src/app/icon.svg`. */
export function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="9" className={light ? "fill-white/10" : "fill-pine"} />
        <path d="M16 19v-7" className="stroke-leaf-bright" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M16 14.5C10.4 14.5 7 11.6 7 6.5c5.6 0 9 2.9 9 8Z" className="fill-leaf" />
        <path d="M16 12.5c0-5 3.4-8 9-8 0 5-3.4 8-9 8Z" className="fill-leaf-bright" />
        <rect x="5" y="17.5" width="22" height="10" rx="2.5" className="fill-white" />
        <rect x="5" y="20" width="22" height="2.5" className="fill-amber" />
      </svg>
      <span className={cn(light && "text-white")}>CRED-BUD</span>
    </span>
  );
}
