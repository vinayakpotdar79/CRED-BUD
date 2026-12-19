"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { PersonaPicker } from "./persona-picker";
import { cn } from "@/lib/utils";

export const STEPS = [
  { href: "/", label: "Cost" },
  { href: "/health", label: "Health" },
  { href: "/plan", label: "Plan" },
  { href: "/act", label: "Act" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-heading text-lg font-bold">
          <Logo />
          ScoreToSavings
        </Link>
        <PersonaPicker />
        <nav aria-label="Steps" className="order-last w-full md:order-none md:w-auto">
          <ol className="grid grid-cols-4 gap-1 md:flex">
            {STEPS.map((step, index) => {
              const active = pathname === step.href;
              return (
                <li key={step.href}>
                  <Link
                    href={step.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                      active ? "bg-ink text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span className="tabular-nums opacity-60">{index + 1}</span>
                    {step.label}
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </header>
  );
}
