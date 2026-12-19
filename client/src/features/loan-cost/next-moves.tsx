"use client";

import Link from "next/link";
import { CalendarClock, HeartPulse, Send, ChevronRight } from "lucide-react";
import { inr, shortDate } from "@/lib/format";
import { useAppState } from "@/lib/profile-store";
import type { ActionPlan, CreditHealth } from "@/lib/types";
import { useApi } from "@/lib/use-api";

/** Live summary of the other three screens for the current profile. */
export function NextMoves() {
  const { profile } = useAppState();
  const { data: health } = useApi<CreditHealth>("/api/credit-health", profile);
  const { data: plan } = useApi<ActionPlan>("/api/action-plan", profile);
  const toFix = health?.factors.filter((f) => f.status === "fix").length;

  const moves = [
    {
      href: "/health",
      icon: HeartPulse,
      tone: "bg-red-100 text-destructive",
      title: toFix === undefined ? "Your health check" : toFix === 0 ? "Nothing urgent to fix" : `${toFix} ${toFix === 1 ? "thing" : "things"} to fix`,
      text: "See what is holding your score back.",
    },
    {
      href: "/plan",
      icon: CalendarClock,
      tone: "bg-amber-100 text-watch",
      title: plan ? `Act by ${shortDate(plan.cycle.payBy)}` : "Your dated plan",
      text: plan?.summary.paydown ? `Pay down ${inr(plan.summary.paydown)} before lenders report.` : "Steps in order, with dates.",
    },
    {
      href: "/act",
      icon: Send,
      tone: "bg-blue-100 text-primary",
      title: "Get your letter",
      text: "Ask for a lower rate or dispute a wrong entry.",
    },
  ];

  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {moves.map(({ href, icon: Icon, tone, title, text }) => (
        <li key={href}>
          <Link href={href} className="panel group flex h-full items-start gap-4 p-5 transition-transform hover:-translate-y-0.5">
            <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-lg font-semibold">{title}</span>
              <span className="text-muted-foreground">{text}</span>
            </span>
            <ChevronRight className="size-5 self-center text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
