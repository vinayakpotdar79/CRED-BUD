"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: number | null;
  min: number;
  max: number;
  money?: boolean;
  decimal?: boolean;
  /** Empty is allowed. */
  optional?: boolean;
  help?: string;
  placeholder?: string;
  /** Show the problem even if the field was never touched. */
  showError?: boolean;
  className?: string;
  onChange: (value: number | null) => void;
}

export const inRange = (value: number | null, min: number, max: number): value is number => value !== null && value >= min && value <= max;

const grouped = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

/** Shows 50,00,000 at rest and plain digits once typing starts. Empty is reported as null. */
export function NumberField({ label, value, min, max, money, decimal, optional, help, placeholder, showError, className, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const invalid = (touched || showError) && draft === null && !(optional && value === null) && !inRange(value, min, max);

  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {money && <span className="absolute inset-y-0 left-3.5 grid place-items-center text-muted-foreground">₹</span>}
        <Input
          id={id}
          inputMode={decimal ? "decimal" : "numeric"}
          autoComplete="off"
          placeholder={placeholder}
          value={draft ?? (value === null ? "" : grouped(value))}
          aria-invalid={invalid}
          aria-describedby={invalid || help ? `${id}-note` : undefined}
          className={cn("h-12 rounded-xl bg-card text-base tabular-nums md:text-base", money ? "pl-8" : "px-3.5", className)}
          onChange={(event) => {
            const text = event.target.value.replace(decimal ? /[^\d.]/g : /\D/g, "");
            const number = Number(text);
            if (Number.isNaN(number)) return;
            setDraft(text);
            onChange(text === "" ? null : number);
          }}
          onBlur={() => {
            setDraft(null);
            setTouched(true);
          }}
        />
      </div>
      {invalid ? (
        <p id={`${id}-note`} className="text-sm text-destructive">
          Enter a number from {grouped(min)} to {grouped(max)}.
        </p>
      ) : (
        help && (
          <p id={`${id}-note`} className="text-sm text-muted-foreground">
            {help}
          </p>
        )
      )}
    </div>
  );
}
