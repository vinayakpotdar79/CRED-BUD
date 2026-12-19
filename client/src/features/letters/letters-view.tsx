"use client";

import { useState } from "react";
import { Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { ApiError } from "@/components/shared/api-state";
import { NumberField } from "@/components/shared/number-field";
import { PageBody, PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { update, useAppState, type State } from "@/lib/profile-store";
import type { Letter } from "@/lib/types";
import { useApi } from "@/lib/use-api";

const TYPES: { value: State["letterType"]; label: string }[] = [
  { value: "rate-reduction", label: "Ask for a lower rate" },
  { value: "dispute", label: "Dispute a wrong entry" },
];

const BUREAUS = ["TransUnion CIBIL", "Experian", "Equifax", "CRIF High Mark"].map((b) => ({ value: b, label: b }));

const ISSUES = [
  { value: "not-mine", label: "This account is not mine" },
  { value: "wrong-late-payment", label: "Late payment shown, but I paid on time" },
  { value: "wrong-balance", label: "Balance is wrong" },
  { value: "closed-shown-open", label: "Closed account shown as open" },
];

function TextField(props: { label: string; value: string; placeholder: string; maxLength: number; onChange: (v: string) => void }) {
  return (
    <Label className="grid gap-1.5">
      {props.label}
      <Input
        className="h-10 bg-card"
        value={props.value}
        placeholder={props.placeholder}
        maxLength={props.maxLength}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </Label>
  );
}

function Choice({ label, items, value, onChange }: { label: string; items: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <Select items={items} value={value} onValueChange={(v) => v && onChange(v as string)}>
        <SelectTrigger aria-label={label} className="w-full bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function LettersView() {
  const { letterType, profile } = useAppState();
  const [form, setForm] = useState({
    name: "",
    lender: "",
    loanLast4: "",
    currentRate: 8.75,
    bureau: "TransUnion CIBIL",
    account: "",
    issue: "not-mine",
  });
  const set = (patch: Partial<typeof form>) => setForm((previous) => ({ ...previous, ...patch }));
  const { name, lender, loanLast4, currentRate, bureau, account, issue } = form;

  const isRate = letterType === "rate-reduction";
  const ready = Boolean(
    isRate ? name.trim() && lender.trim() && /^\d{4}$/.test(loanLast4) : name.trim() && account.trim(),
  );
  const request = !ready
    ? null
    : isRate
      ? { type: letterType, name, lender, loanLast4, currentRate, score: profile.score }
      : { type: letterType, name, bureau, account, issue };

  const { data, error, retry } = useApi<Letter>("/api/letters", request);
  const letter = ready ? data : undefined;

  async function copy(text: Letter) {
    try {
      await navigator.clipboard.writeText(`Subject: ${text.subject}\n\n${text.body}`);
      toast.success("Letter copied");
    } catch {
      toast.error("Could not copy. Select the text and copy it by hand.");
    }
  }

  return (
    <>
      <PageHero title="Turn it into money saved" lead="A ready letter to send. Fill in the blanks, copy it, and email it yourself.">
      <div role="group" aria-label="Letter type" className="mt-6 inline-flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-white/10 p-1">
        {TYPES.map((type) => (
          <Button
            key={type.value}
            variant={letterType === type.value ? "default" : "ghost"}
            aria-pressed={letterType === type.value}
            className={`h-10 rounded-xl px-5 ${letterType === type.value ? "" : "text-white hover:bg-white/10 hover:text-white"}`}
            onClick={() => update({ letterType: type.value })}
          >
            {type.label}
          </Button>
        ))}
      </div>
      </PageHero>

      <PageBody>
      {error && ready && <ApiError message={error} onRetry={retry} />}

      <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
        <form onSubmit={(e) => e.preventDefault()} className="panel grid gap-4 p-5 sm:p-6">
          <TextField label="Your name" value={name} placeholder="As on the loan" maxLength={60} onChange={(v) => set({ name: v })} />
          {isRate ? (
            <>
              <TextField label="Lender" value={lender} placeholder="Bank or housing finance company" maxLength={60} onChange={(v) => set({ lender: v })} />
              <TextField label="Loan account, last 4 digits" value={loanLast4} placeholder="1234" maxLength={4} onChange={(v) => set({ loanLast4: v.replace(/\D/g, "") })} />
              <NumberField label="Current rate (%)" value={currentRate} min={1} max={30} step={0.05} onChange={(v) => set({ currentRate: v })} />
            </>
          ) : (
            <>
              <Choice label="Credit bureau" items={BUREAUS} value={bureau} onChange={(v) => set({ bureau: v })} />
              <TextField label="Which account?" value={account} placeholder="Lender and account type" maxLength={120} onChange={(v) => set({ account: v })} />
              <Choice label="What is wrong?" items={ISSUES} value={issue} onChange={(v) => set({ issue: v })} />
            </>
          )}
        </form>

        <section aria-live="polite" className="panel overflow-hidden">
          <div className="border-b bg-muted/60 px-5 py-4 sm:px-8">
            <p className="text-sm text-muted-foreground">
              To: {isRate ? lender.trim() || "your lender" : bureau}
            </p>
            {letter ? <h2 className="text-lg font-semibold">{letter.subject}</h2> : <p className="text-lg font-semibold text-muted-foreground">Your subject line</p>}
          </div>
          <div className="p-5 sm:p-8">
            {letter ? (
              <>
                <p className="max-w-prose leading-relaxed whitespace-pre-wrap">{letter.body}</p>
                <Button className="mt-6 h-12 rounded-xl px-6 text-base" onClick={() => copy(letter)}>
                  <Copy /> Copy letter
                </Button>
              </>
            ) : (
              <div className="grid justify-items-center gap-4 py-12 text-center text-muted-foreground">
                <Mail className="size-10" aria-hidden />
                <p>Fill in your details and the letter appears here.</p>
              </div>
            )}
          </div>
        </section>
      </div>
      </PageBody>
    </>
  );
}
