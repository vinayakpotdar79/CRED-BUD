"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Copy, FileSearch, FileWarning, Mail, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import { DisputeTracker } from "./dispute-tracker";
import { ApiError } from "@/components/shared/api-state";
import { AppPage, PageTitle } from "@/components/shared/app-page";
import { Choice, TextField } from "@/components/shared/fields";
import { NumberField, inRange } from "@/components/shared/number-field";
import { Button } from "@/components/ui/button";
import { ReportCheck } from "@/features/report-check/report-check";
import { track } from "@/lib/analytics";
import { api } from "@/lib/api";
import type { Active } from "@/lib/app-data";
import { ASK_FROM_SCORE, BUREAUS, ISSUES } from "@/lib/constants";
import { hasPersonalId, PERSONAL_ID_MESSAGE } from "@/lib/pii";
import type { Dispute, Finding, Letter } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

type LetterType = "rate-reduction" | "dispute";
type View = "check" | LetterType;

const TYPES = [
  { value: "check", label: "Check my report", text: "Find mistakes first", icon: FileSearch },
  { value: "rate-reduction", label: "Ask for a lower rate", text: "To your home loan lender", icon: TrendingDown },
  { value: "dispute", label: "Dispute a wrong entry", text: "To the credit bureau", icon: FileWarning },
] as const;

function Letters({ active }: { active: Active }) {
  const { profile, kind } = active;
  const requested = useSearchParams().get("type");
  const asked = TYPES.find((t) => t.value === requested)?.value;
  const [view, setView] = useState<View>(asked ?? "rate-reduction");
  // The screen stays mounted between visits, so follow a new link.
  const [followed, setFollowed] = useState(asked);
  if (asked !== followed) {
    setFollowed(asked);
    if (asked) setView(asked);
  }
  const letterType: LetterType = view === "rate-reduction" ? view : "dispute";
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  useEffect(() => {
    if (kind === "own") api<Dispute[]>("/api/disputes").then(setDisputes, () => toast.error("Could not load your saved disputes."));
  }, [kind]);
  const [form, setForm] = useState({
    name: "",
    lender: "",
    loanLast4: "",
    currentRate: null as number | null,
    bureau: "TransUnion CIBIL",
    account: "",
    issue: "not-mine",
  });
  const set = (patch: Partial<typeof form>) => setForm((previous) => ({ ...previous, ...patch }));
  const { name, lender, loanLast4, currentRate, bureau, account, issue } = form;

  const isRate = letterType === "rate-reduction";
  const ready = Boolean(
    isRate ? name.trim() && lender.trim() && /^\d{4}$/.test(loanLast4) && inRange(currentRate, 1, 30) : name.trim() && account.trim() && !hasPersonalId(account),
  );
  const request = !ready || view === "check"
    ? null
    : isRate
      ? { type: letterType, name, lender, loanLast4, currentRate, score: profile.score }
      : { type: letterType, name, bureau, account, issue };

  const { data, error, retry } = useApi<Letter>("/api/letters", request);
  const letter = ready ? data : undefined;

  async function updateDisputes(request: Promise<Dispute[]>, message: string) {
    try {
      setDisputes(await request);
      toast.success(message);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  function saveDispute() {
    track("dispute_saved", {});
    void updateDisputes(api("/api/disputes", { body: { bureau, account, issue } }), "Dispute saved below");
  }

  function writeLetter({ issue, account }: Finding, fromPdf: boolean) {
    set({ issue, account, ...(fromPdf && { bureau: "TransUnion CIBIL" }) });
    setView("dispute");
    window.scrollTo({ top: 0 });
  }

  async function copy(text: Letter) {
    try {
      await navigator.clipboard.writeText(`Subject: ${text.subject}\n\n${text.body}`);
      toast.success("Letter copied");
      track("letter_copied", { type: letterType });
    } catch {
      toast.error("Could not copy. Select the text and copy it by hand.");
    }
  }

  return (
    <>
      <PageTitle title="Letters ready to send" lead="Find mistakes in your credit report, then copy the right letter and email it yourself." />
      <div role="group" aria-label="What do you want to do?" className="mb-6 grid gap-3 md:grid-cols-3">
        {TYPES.map(({ value, label, text, icon: Icon }) => {
          const chosen = view === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={chosen}
              onClick={() => setView(value)}
              className={cn("flex cursor-pointer items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left transition-colors sm:p-5", chosen ? "border-primary" : "border-transparent hover:border-input")}
            >
              <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", chosen ? "bg-primary text-white" : "bg-muted")}>
                <Icon className="size-6" aria-hidden />
              </span>
              <span>
                <span className="block text-lg font-semibold">{label}</span>
                <span className="text-muted-foreground">{text}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Kept mounted, so writing one letter does not lose the other findings. */}
      <div hidden={view !== "check"}>
        <ReportCheck onWrite={writeLetter} />
      </div>

      {isRate && profile.score < ASK_FROM_SCORE && (
        <p className="mb-6 rounded-2xl bg-amber-soft p-5">
          With a score of {profile.score}, a lender is less likely to agree. It is usually better to wait until you reach {ASK_FROM_SCORE}.
        </p>
      )}
      {error && request && <ApiError message={error} onRetry={retry} />}

      <div className={cn("grid items-start gap-6 lg:grid-cols-[2fr_3fr]", view === "check" && "hidden")}>
        <form onSubmit={(e) => e.preventDefault()} className="panel grid gap-5 p-5 sm:p-7">
          <TextField label="Your name" value={name} placeholder="As on the loan" maxLength={60} onChange={(v) => set({ name: v })} />
          {isRate ? (
            <>
              <TextField label="Lender" value={lender} placeholder="Bank or housing finance company" maxLength={60} onChange={(v) => set({ lender: v })} />
              <TextField label="Loan account, last 4 digits" value={loanLast4} placeholder="1234" maxLength={4} onChange={(v) => set({ loanLast4: v.replace(/\D/g, "") })} />
              <NumberField label="Current rate (%)" decimal placeholder="8.75" value={currentRate} min={1} max={30} onChange={(v) => set({ currentRate: v })} />
            </>
          ) : (
            <>
              <Choice label="Credit bureau" items={BUREAUS} value={bureau} onChange={(v) => set({ bureau: v })} />
              <TextField label="Which account?" value={account} placeholder="Lender and type, no account number" maxLength={120} error={hasPersonalId(account) ? PERSONAL_ID_MESSAGE : undefined} onChange={(v) => set({ account: v })} />
              <Choice label="What is wrong?" items={ISSUES} value={issue} onChange={(v) => set({ issue: v })} />
            </>
          )}
        </form>

        <section aria-live="polite" className="panel overflow-hidden shadow-[0_30px_60px_-40px_rgb(10_47_38/0.5)]">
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
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button size="xl" onClick={() => copy(letter)}>
                    <Copy /> Copy letter
                  </Button>
                  {!isRate && kind === "own" && (
                    <Button variant="outline" size="xl" onClick={saveDispute}>
                      Track this dispute
                    </Button>
                  )}
                </div>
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
      <DisputeTracker
        disputes={kind === "own" ? disputes : []}
        onStatus={(id, status) => updateDisputes(api(`/api/disputes/${id}`, { method: "PATCH", body: { status } }), status === "sent" ? "Marked as sent" : "Marked as resolved")}
      />
    </>
  );
}

export const LettersView = () => <AppPage>{(active) => <Letters key={active.id} active={active} />}</AppPage>;
