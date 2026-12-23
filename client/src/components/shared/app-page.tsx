"use client";

import Link from "next/link";
import { ApiError, Loading } from "./api-state";
import { useAppData, type Active } from "@/lib/app-data";
import { cn } from "@/lib/utils";

/** Always clear whose numbers are on screen, and how to switch. */
function SampleBar({ active }: { active: Active }) {
  const { personas, hasOwn, pickSample, showOwn } = useAppData();
  const action = "font-semibold text-primary underline underline-offset-4 sm:ml-auto";

  return (
    <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-amber-soft px-4 py-3">
      <p className="text-sm font-medium">Sample person, not real data</p>
      <div role="group" aria-label="Sample person" className="flex flex-wrap gap-1.5">
        {personas.map((p) => {
          const current = p.id === active.id;
          return (
            <button
              key={p.id}
              type="button"
              title={p.summary}
              aria-pressed={current}
              onClick={() => pickSample(p.id)}
              className={cn("h-9 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors", current ? "bg-pine text-white" : "bg-white hover:bg-leaf-soft")}
            >
              {p.name}
            </button>
          );
        })}
      </div>
      {hasOwn ? (
        <button type="button" onClick={showOwn} className={cn(action, "cursor-pointer")}>
          Back to my numbers
        </button>
      ) : (
        <Link href="/start" className={action}>
          Use my own numbers
        </Link>
      )}
    </div>
  );
}

/** Waits for the account, then hands the person on screen to the page. */
export function AppPage({ children }: { children: (active: Active) => React.ReactNode }) {
  const { status, active, reload } = useAppData();

  return (
    <div className="wrap pt-6 lg:pt-10">
      {active ? (
        <>
          {active.kind === "sample" && <SampleBar active={active} />}
          {children(active)}
        </>
      ) : status === "error" ? (
        <ApiError message="Can't reach the server. Wait a moment, then try again." onRetry={reload} />
      ) : (
        <Loading className="h-[70vh]" />
      )}
    </div>
  );
}

export function PageTitle({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>
        <h1 className="text-3xl font-bold text-balance sm:text-4xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{lead}</p>}
      </div>
      {children}
    </div>
  );
}
