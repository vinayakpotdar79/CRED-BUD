"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Loading } from "@/components/shared/api-state";
import { NumberField, inRange } from "@/components/shared/number-field";
import { PaymentCard } from "@/components/shared/payment-card";
import { ScoreGauge } from "@/components/shared/score-gauge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { track } from "@/lib/analytics";
import { useAppData, type Active } from "@/lib/app-data";
import { inrShort } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CardDraft {
  key: number;
  name: string;
  limit: number | null;
  balance: number | null;
}

interface Form {
  score: number | null;
  loanAmount: number | null;
  tenureYears: number | null;
  cards: CardDraft[];
  missedPayments: number | null;
  overdueAmount: number | null;
  enquiries: number | null;
  oldestAccountYears: number | null;
  hasSecuredLoan: boolean;
}

const RANGE = {
  score: [300, 900],
  loanAmount: [100_000, 100_000_000],
  tenureYears: [1, 30],
  limit: [1000, 10_000_000],
  balance: [0, 10_000_000],
  missedPayments: [0, 24],
  overdueAmount: [0, 100_000_000],
  enquiries: [0, 50],
  oldestAccountYears: [0, 60],
} as const;

const STEPS = [
  { short: "Score and loan", title: "Your score and home loan", lead: "Your score is free to check once a year on each bureau's site, and in many bank apps." },
  { short: "Cards", title: "Your credit cards", lead: "Open your card app and copy the limit and the amount used today." },
  { short: "History", title: "Your payment history", lead: "Rough answers are fine. You can change them later." },
];

const MAX_CARDS = 10;
let nextKey = 1;

const ok = (value: number | null, field: keyof typeof RANGE) => inRange(value, RANGE[field][0], RANGE[field][1]);

function initialForm(own: Active | null): Form {
  if (!own) {
    return {
      score: null,
      loanAmount: null,
      tenureYears: null,
      cards: [{ key: 0, name: "", limit: null, balance: null }],
      missedPayments: 0,
      overdueAmount: 0,
      enquiries: 0,
      oldestAccountYears: null,
      hasSecuredLoan: true,
    };
  }
  const { cards, ...rest } = own.profile;
  return { ...rest, loanAmount: own.loanAmount, tenureYears: own.tenureYears, cards: cards.map((card) => ({ ...card, key: nextKey++ })) };
}

function stepIsValid(step: number, form: Form): boolean {
  if (step === 0) return ok(form.score, "score") && ok(form.loanAmount, "loanAmount") && ok(form.tenureYears, "tenureYears");
  if (step === 1) return form.cards.every((c) => ok(c.limit, "limit") && ok(c.balance, "balance"));
  return (["missedPayments", "overdueAmount", "enquiries", "oldestAccountYears"] as const).every((f) => ok(form[f], f));
}

/** Fills in beside the form as the person types. */
function Preview({ form }: { form: Form }) {
  const cards = form.cards.flatMap((c) => (inRange(c.limit, RANGE.limit[0], RANGE.limit[1]) ? [{ ...c, limit: c.limit, balance: c.balance ?? 0 }] : []));
  return (
    <aside aria-label="Your numbers so far" className="pine-panel sticky top-28 hidden min-h-[34rem] flex-col gap-6 rounded-[2rem] p-8 lg:flex">
      <h2 className="text-xl font-bold">Your numbers so far</h2>
      {inRange(form.score, RANGE.score[0], RANGE.score[1]) ? (
        <ScoreGauge score={form.score} className="max-w-60" />
      ) : (
        <p className="grid flex-1 place-items-center rounded-3xl border-2 border-dashed border-white/20 p-8 text-center text-lg text-white/75">Type your score and it shows up here.</p>
      )}
      {inRange(form.loanAmount, RANGE.loanAmount[0], RANGE.loanAmount[1]) && (
        <p data-private className="flex items-baseline justify-between border-t border-white/15 pt-5">
          <span className="text-white/75">Home loan</span>
          <span className="text-2xl font-bold">
            {inrShort(form.loanAmount)}
            {ok(form.tenureYears, "tenureYears") && <span className="text-base font-medium text-white/75">, {form.tenureYears} years</span>}
          </span>
        </p>
      )}
      {cards.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {cards.slice(0, 4).map((c, i) => (
            <PaymentCard key={c.key} index={i} name={c.name} limit={c.limit} balance={c.balance} className="p-3 sm:p-3.5 [&_p]:text-xs [&_p.text-4xl]:text-2xl" />
          ))}
        </div>
      )}
    </aside>
  );
}

function StartForm({ own }: { own: Active | null }) {
  const router = useRouter();
  const { saveNumbers } = useAppData();
  const [form, setForm] = useState(() => initialForm(own));
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<Form>) => setForm((previous) => ({ ...previous, ...patch }));
  const setCard = (key: number, patch: Partial<CardDraft>) => set({ cards: form.cards.map((c) => (c.key === key ? { ...c, ...patch } : c)) });

  /** Shared wiring for the plain number questions. */
  const field = (name: Exclude<keyof Form, "cards" | "hasSecuredLoan">) => ({
    value: form[name],
    min: RANGE[name][0],
    max: RANGE[name][1],
    showError: showErrors,
    onChange: (value: number | null) => set({ [name]: value }),
  });

  function goTo(next: number) {
    setShowErrors(false);
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!stepIsValid(step, form)) {
      setShowErrors(true);
      return;
    }
    track("setup_step_done", { step: step + 1 });
    if (step < STEPS.length - 1) {
      goTo(step + 1);
      return;
    }
    setSaving(true);
    try {
      await saveNumbers({
        score: form.score!,
        loanAmount: form.loanAmount!,
        tenureYears: form.tenureYears!,
        cards: form.cards.map((c, i) => ({ name: c.name.trim() || `Card ${i + 1}`, limit: c.limit!, balance: c.balance! })),
        missedPayments: form.missedPayments!,
        overdueAmount: form.overdueAmount!,
        enquiries: form.enquiries!,
        oldestAccountYears: form.oldestAccountYears!,
        hasSecuredLoan: form.hasSecuredLoan,
      });
      toast.success("Numbers saved");
      router.push("/overview");
    } catch (error) {
      toast.error((error as Error).message);
      setSaving(false);
    }
  }

  return (
    <div className="wrap grid items-start gap-12 pt-6 lg:grid-cols-[1fr_26rem] lg:pt-10">
    <form onSubmit={submit} noValidate className="mx-auto w-full max-w-2xl">
      <p className="sr-only">
        Step {step + 1} of {STEPS.length}
      </p>
      <ol className="grid grid-cols-3 gap-2" aria-hidden>
        {STEPS.map((s, i) => (
          <li key={s.title} className={cn("border-t-4 pt-3 text-sm font-semibold transition-colors", i <= step ? "border-primary" : "border-border text-muted-foreground")}>
            {i + 1}. {s.short}
          </li>
        ))}
      </ol>
      <h1 className="mt-10 text-3xl font-bold text-balance sm:text-5xl">{STEPS[step]!.title}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{STEPS[step]!.lead}</p>

      <div className="panel mt-8 grid gap-7 p-5 sm:p-8">
        {step === 0 && (
          <>
            <NumberField label="Credit score" placeholder="728" help="From CIBIL, Experian, Equifax or CRIF High Mark." {...field("score")} />
            <NumberField label="Home loan amount" money placeholder="50,00,000" help="What you still owe, or the loan you plan to take." {...field("loanAmount")} />
            <NumberField label="Years left on the loan" placeholder="20" {...field("tenureYears")} />
          </>
        )}

        {step === 1 && (
          <>
            {form.cards.length === 0 && <p className="text-muted-foreground">No cards added. Continue if you do not have one.</p>}
            {form.cards.map((card, index) => (
              <fieldset key={card.key} className="grid gap-4 rounded-2xl bg-muted/60 p-4">
                <legend className="sr-only">Card {index + 1}</legend>
                <div className="flex items-end gap-2">
                  <Label className="grid flex-1 gap-1.5">
                    Card name
                    <Input
                      value={card.name}
                      maxLength={40}
                      placeholder={`Card ${index + 1}`}
                      autoComplete="off"
                      className="h-12 rounded-xl bg-card px-3.5 text-base md:text-base"
                      onChange={(e) => setCard(card.key, { name: e.target.value })}
                    />
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-12 rounded-xl"
                    aria-label={`Remove card ${index + 1}`}
                    onClick={() => set({ cards: form.cards.filter((c) => c.key !== card.key) })}
                  >
                    <Trash2 className="size-5" />
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField label="Card limit" money value={card.limit} min={RANGE.limit[0]} max={RANGE.limit[1]} showError={showErrors} placeholder="1,50,000" onChange={(limit) => setCard(card.key, { limit })} />
                  <NumberField label="Used right now" money value={card.balance} min={RANGE.balance[0]} max={RANGE.balance[1]} showError={showErrors} placeholder="60,000" onChange={(balance) => setCard(card.key, { balance })} />
                </div>
              </fieldset>
            ))}
            {form.cards.length < MAX_CARDS && (
              <Button type="button" variant="outline" className="h-12 rounded-xl text-base" onClick={() => set({ cards: [...form.cards, { key: nextKey++, name: "", limit: null, balance: null }] })}>
                <Plus /> Add a card
              </Button>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2">
              <NumberField label="Payments missed in 12 months" help="EMIs or card bills." {...field("missedPayments")} />
              <NumberField label="Overdue right now" money help="Enter 0 if nothing is late." {...field("overdueAmount")} />
              <NumberField label="Loans or cards applied for" help="In the last 6 months." {...field("enquiries")} />
              <NumberField label="Age of oldest loan or card" decimal placeholder="4" help="In years." {...field("oldestAccountYears")} />
            </div>
            <Label className="flex items-center gap-3 rounded-xl bg-muted/60 p-4 text-base font-normal">
              <Checkbox className="size-5" checked={form.hasSecuredLoan} onCheckedChange={(checked) => set({ hasSecuredLoan: checked === true })} />
              I already have a home, car or gold loan
            </Label>
          </>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        {step > 0 && (
          <Button type="button" variant="outline" size="xl" onClick={() => goTo(step - 1)}>
            Back
          </Button>
        )}
        <Button type="submit" disabled={saving} size="xl" className="flex-1">
          {step < STEPS.length - 1 ? "Continue" : saving ? "Saving…" : "Show my overview"}
        </Button>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">Never enter your PAN, card number or password here.</p>
    </form>
    <Preview form={form} />
    </div>
  );
}

export function StartView() {
  const { status, active, hasOwn, saves, showOwn } = useAppData();
  if (status === "loading") {
    return (
      <div className="mx-auto max-w-xl px-4 pt-12">
        <Loading className="h-96" />
      </div>
    );
  }
  // Someone browsing a sample who already has numbers should edit their own.
  if (hasOwn && active?.kind === "sample") {
    return (
      <div className="mx-auto grid max-w-xl gap-5 px-4 pt-12">
        <h1 className="text-3xl font-bold">You already have saved numbers</h1>
        <Button size="xl" onClick={showOwn}>
          Update my numbers
        </Button>
      </div>
    );
  }
  return <StartForm key={`${saves}-${hasOwn}`} own={active?.kind === "own" ? active : null} />;
}
