import { CalendarCheck, CircleAlert, CircleCheck, CircleDot, CreditCard, FileSearch, Hourglass, Layers, type LucideIcon } from "lucide-react";
import type { Factor } from "@/lib/types";

/** Status is always shown with words as well as colour. */
export const STATUS = {
  fix: { label: "Fix this", icon: CircleAlert, tint: "bg-coral-soft text-coral-deep", order: 0 },
  watch: { label: "Watch", icon: CircleDot, tint: "bg-amber-soft text-watch", order: 1 },
  good: { label: "Good", icon: CircleCheck, tint: "bg-leaf-soft text-good", order: 2 },
} as const;

const ICONS: Record<string, LucideIcon> = { payments: CalendarCheck, utilisation: CreditCard, enquiries: FileSearch, age: Hourglass, mix: Layers };

export const factorIcon = (id: string): LucideIcon => ICONS[id] ?? CircleDot;

export const worstFirst = (factors: Factor[]) => [...factors].sort((a, b) => STATUS[a.status].order - STATUS[b.status].order);
