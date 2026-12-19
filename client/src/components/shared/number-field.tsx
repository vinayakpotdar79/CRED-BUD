"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  hint?: string;
  onChange: (value: number) => void;
}

/** Commits only values inside the range, so half-typed input never reaches the server. */
export function NumberField({ label, value, min, max, step = 1, hint, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && (draft === "" || Number(draft) < min || Number(draft) > max);

  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={draft ?? value}
        aria-invalid={invalid}
        className="h-10 bg-card tabular-nums"
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const number = Number(next);
          const whole = step < 1 || Number.isInteger(number);
          if (next !== "" && whole && number >= min && number <= max) onChange(number);
        }}
        onBlur={() => setDraft(null)}
      />
      {invalid ? (
        <p className="text-sm text-destructive">
          Enter a number from {min.toLocaleString("en-IN")} to {max.toLocaleString("en-IN")}.
        </p>
      ) : (
        hint && <p className="text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
