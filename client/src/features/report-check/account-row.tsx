"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Choice, TextField } from "@/components/shared/fields";
import { NumberField } from "@/components/shared/number-field";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";
import { hasPersonalId, PERSONAL_ID_MESSAGE } from "@/lib/pii";
import type { ReportAccount } from "@/lib/types";

export interface Row extends ReportAccount {
  key: number;
  /** An issue, or "fine". */
  problem: string;
}

const TYPES = ["Credit card", "Home loan", "Personal loan", "Vehicle loan", "Gold loan", "Education loan", "Consumer loan", "Business loan", "Other account"].map((t) => ({ value: t, label: t }));
const STATUS = [
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];
const PROBLEMS = [
  { value: "fine", label: "Looks right to me" },
  { value: "not-mine", label: "This is not mine" },
  { value: "closed-shown-open", label: "I closed this" },
  { value: "wrong-late-payment", label: "I paid on time" },
  { value: "wrong-balance", label: "Balance or limit is wrong" },
];
const MAX = 100_000_000;

export const lenderError = (lender: string) => (!lender.trim() ? "Fill this in" : hasPersonalId(lender) ? PERSONAL_ID_MESSAGE : undefined);

function describe({ closed, balance, limit, overdue, lateMonths }: Row): string {
  const parts = [closed ? "Closed" : "Open", balance === null ? "balance not found" : `balance ${inr(balance)}${limit ? ` of ${inr(limit)}` : ""}`];
  if (overdue) parts.push(`${inr(overdue)} overdue`);
  if (lateMonths) parts.push(`${lateMonths} late ${lateMonths === 1 ? "month" : "months"}`);
  return parts.join(", ");
}

export function AccountRow({ row, onChange }: { row: Row; onChange: (patch: Partial<Row>) => void }) {
  const [editing, setEditing] = useState(false);
  const error = lenderError(row.lender);
  const open = editing || Boolean(error);

  return (
    <li className="grid gap-5 p-5 sm:p-6">
      <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_16rem]">
        <div>
          <p className="text-lg font-semibold">
            {row.lender || "Lender not found"}, {row.type.toLowerCase()}
          </p>
          <p className="text-muted-foreground">{describe(row)}</p>
        </div>
        <Button variant="ghost" size="lg" className="-ml-4 justify-self-start px-4 md:ml-0" aria-expanded={open} onClick={() => setEditing(!editing)}>
          <Pencil /> {open ? "Done" : "Edit"}
        </Button>
        <Choice label="Is this right?" items={PROBLEMS.filter((p) => p.value !== "closed-shown-open" || !row.closed)} value={row.problem} onChange={(problem) => onChange({ problem })} />
      </div>
      {open && (
        <div className="grid gap-4 rounded-2xl bg-muted/60 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField label="Lender" value={row.lender} maxLength={40} error={error} onChange={(lender) => onChange({ lender })} />
          <Choice label="Type" items={TYPES} value={row.type} onChange={(type) => onChange({ type: type as Row["type"] })} />
          <Choice
            label="Status"
            items={STATUS}
            value={row.closed ? "closed" : "open"}
            onChange={(status) => onChange({ closed: status === "closed", ...(status === "closed" && row.problem === "closed-shown-open" && { problem: "fine" }) })}
          />
          <NumberField label="Balance" money optional value={row.balance} min={0} max={MAX} onChange={(balance) => onChange({ balance })} />
          <NumberField label="Limit or loan amount" money optional value={row.limit} min={0} max={MAX} onChange={(limit) => onChange({ limit })} />
          <NumberField label="Overdue" money optional value={row.overdue} min={0} max={MAX} onChange={(overdue) => onChange({ overdue })} />
          <NumberField label="Late months" optional value={row.lateMonths} min={0} max={36} onChange={(months) => onChange({ lateMonths: months ?? 0 })} />
        </div>
      )}
    </li>
  );
}
