"use client";

import { useRef, useState } from "react";
import { FileText, ListChecks, LoaderCircle, Lock } from "lucide-react";
import { AccountRow, lenderError, type Row } from "./account-row";
import { FindingsList } from "./findings-list";
import { answerError, QUESTIONS, QuestionList, type Answers } from "./questions";
import type { ReadResult } from "./read-pdf";
import { TextField } from "@/components/shared/fields";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { api } from "@/lib/api";
import type { Finding, ReportAccount } from "@/lib/types";

type Stage = "choose" | "reading" | "password" | "check" | "results";

const PROBLEM: Partial<Record<ReadResult["status"], string>> = {
  "no-text": "This PDF is a scan, so there is no text to read. Answer the questions below instead.",
  "unknown-layout": "We can only read CIBIL reports so far, and not every version. Answer the questions below instead.",
  "not-readable": "This file could not be opened as a PDF. Try another file, or answer the questions below.",
};

const inLimits = (value: number | null, max: number) => value === null || value <= max;
const rowIsValid = (row: Row) =>
  !lenderError(row.lender) && [row.balance, row.limit, row.overdue].every((v) => inLimits(v, 100_000_000)) && row.lateMonths <= 36;

/** Finds mistakes in a credit report. The report itself stays in this browser. */
export function ReportCheck({ onWrite }: { onWrite: (finding: Finding, fromPdf: boolean) => void }) {
  const [stage, setStage] = useState<Stage>("choose");
  const [notice, setNotice] = useState<string>();
  const [rows, setRows] = useState<Row[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [findings, setFindings] = useState<Finding[]>([]);
  const [password, setPassword] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [sending, setSending] = useState(false);
  const file = useRef<Blob>(null);
  const picker = useRef<HTMLInputElement>(null);

  const fromPdf = rows.length > 0;
  const questions = QUESTIONS.filter((q) => !fromPdf || q.always);

  function restart() {
    file.current = null;
    setStage("choose");
    setNotice(undefined);
    setRows([]);
    setAnswers({});
    setFindings([]);
    setPassword("");
    setShowErrors(false);
  }

  async function read(pdf: Blob, secret?: string) {
    file.current = pdf;
    setNotice(undefined);
    setStage("reading");
    let result: ReadResult;
    try {
      const { readReport } = await import("./read-pdf");
      result = await readReport(pdf, secret);
    } catch {
      result = { status: "not-readable" };
    }
    track("report_pdf_read", { result: result.status });

    if (result.status === "needs-password" || result.status === "wrong-password") {
      setNotice(result.status === "wrong-password" ? "That password did not open the file." : undefined);
      setStage("password");
      return;
    }
    // The file and password are no longer needed, so let go of them.
    file.current = null;
    setPassword("");
    if (result.status === "ok") {
      setRows(result.accounts.map((account, key) => ({ ...account, key, problem: "fine" })));
      setStage("check");
    } else {
      setNotice(PROBLEM[result.status]);
      setStage("choose");
    }
  }

  async function readSample() {
    setStage("reading");
    try {
      const response = await fetch("/sample-credit-report.pdf");
      if (!response.ok) throw new Error();
      await read(await response.blob());
    } catch {
      setNotice("Could not load the sample. Try again.");
      setStage("choose");
    }
  }

  const request = {
    // Someone else's account is disputed as a whole, so its numbers do not matter.
    accounts: rows
      .filter((row) => row.problem !== "not-mine")
      .map(({ lender, type, closed, balance, limit, overdue, lateMonths }): ReportAccount => ({ lender: lender.trim(), type, closed, balance, limit, overdue, lateMonths })),
    spotted: [
      ...rows.filter((row) => row.problem !== "fine").map((row) => ({ issue: row.problem, account: `${row.lender.trim()}, ${row.type.toLowerCase()}` })),
      ...questions.filter((q) => answers[q.issue]?.bad).map((q) => ({ issue: q.issue, account: q.follow ? answers[q.issue]!.account.trim() : "Personal details" })),
    ],
  };

  async function submit() {
    const complete = questions.every((q) => answers[q.issue] && !answerError(q, answers[q.issue])) && rows.every(rowIsValid);
    setShowErrors(true);
    if (!complete) {
      setNotice("Finish the marked answers first.");
      return;
    }
    setNotice(undefined);
    setSending(true);
    try {
      const result = await api<{ findings: Finding[] }>("/api/report-check", { body: request });
      setFindings(result.findings);
      setStage("results");
      track("report_checked", { way: fromPdf ? "pdf" : "questions" });
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setSending(false);
    }
  }

  const message = notice && (
    <p role="alert" className="mb-5 rounded-2xl bg-amber-soft p-5">
      {notice}
    </p>
  );

  if (stage === "results") {
    return (
      <div data-private>
        <FindingsList findings={findings} onRestart={restart} onWrite={(finding) => onWrite(finding, fromPdf)} onDismiss={(finding) => setFindings((all) => all.filter((f) => f !== finding))} />
      </div>
    );
  }

  if (stage === "reading") {
    return (
      <div role="status" className="panel grid justify-items-center gap-4 p-12 text-center">
        <LoaderCircle className="size-10 animate-spin text-primary" aria-hidden />
        <p className="text-lg font-semibold">Reading the report on your device</p>
      </div>
    );
  }

  if (stage === "password") {
    return (
      <form
        className="panel mx-auto grid max-w-xl gap-5 p-6 sm:p-8"
        data-private
        onSubmit={(e) => {
          e.preventDefault();
          if (file.current && password) void read(file.current, password);
        }}
      >
        <div>
          <h2 className="text-2xl font-bold">This PDF has a password</h2>
          <p className="mt-1 text-muted-foreground">It is the one your bureau told you to open the file with. It is used only on this device.</p>
        </div>
        <TextField label="PDF password" type="password" maxLength={100} value={password} error={notice} onChange={setPassword} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="xl" disabled={!password}>
            Open report
          </Button>
          <Button variant="outline" size="xl" onClick={restart}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  if (stage === "choose") {
    return (
      <div>
        {message}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="panel flex flex-col items-start gap-4 p-6 sm:p-8">
            <ListChecks className="size-10 text-primary" aria-hidden />
            <div>
              <h2 className="text-2xl font-bold">Answer six questions</h2>
              <p className="mt-2 text-muted-foreground">Open your report from any bureau beside this page. We tell you where to look and what counts as a mistake.</p>
            </div>
            <Button size="xl" className="mt-auto" onClick={() => (setNotice(undefined), setStage("check"))}>
              Start the questions
            </Button>
          </section>
          <section className="panel flex flex-col items-start gap-4 p-6 sm:p-8">
            <FileText className="size-10 text-primary" aria-hidden />
            <div>
              <h2 className="text-2xl font-bold">Fill from my PDF</h2>
              <p className="mt-2 text-muted-foreground">Early version, for CIBIL reports. It picks out your accounts and points at what looks odd.</p>
            </div>
            <p className="flex gap-3 rounded-2xl bg-leaf-soft p-4">
              <Lock className="mt-0.5 size-5 shrink-0 text-good" aria-hidden />
              Your file is read on this device and never uploaded. PAN, name, address and account numbers are left out.
            </p>
            <div className="mt-auto flex flex-wrap gap-3">
              <input
                ref={picker}
                type="file"
                accept="application/pdf,.pdf"
                aria-label="Credit report PDF"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  e.target.value = "";
                  if (picked) void read(picked);
                }}
              />
              <Button size="xl" onClick={() => picker.current?.click()}>
                Choose PDF
              </Button>
              <Button variant="outline" size="xl" onClick={readSample}>
                Try a made-up report
              </Button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div data-private className="grid gap-8">
      {fromPdf && (
        <section>
          <h2 className="text-2xl font-bold">{rows.length === 1 ? "We found 1 account" : `We found ${rows.length} accounts`}</h2>
          <p className="mb-4 text-muted-foreground">Compare with your report. Fix anything we read wrongly, and tell us which entries are mistakes.</p>
          <ul className="panel divide-y">
            {rows.map((row) => (
              <AccountRow key={row.key} row={row} onChange={(patch) => setRows((all) => all.map((r) => (r.key === row.key ? { ...r, ...patch } : r)))} />
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2 className="mb-4 text-2xl font-bold">{fromPdf ? "Two more checks" : "Compare your report with these"}</h2>
        <QuestionList questions={questions} answers={answers} showErrors={showErrors} onAnswer={(issue, answer) => {
            setNotice(undefined);
            setAnswers((all) => ({ ...all, [issue]: answer }));
          }} />
      </section>
      {fromPdf && (
        <details className="panel p-5 sm:p-6">
          <summary className="cursor-pointer font-semibold">See exactly what we send</summary>
          <p className="mt-2 text-muted-foreground">This is everything that leaves your device. We check it and do not save it.</p>
          <pre className="mt-4 max-h-80 overflow-auto rounded-xl bg-muted p-4 text-sm">{JSON.stringify(request, null, 2)}</pre>
        </details>
      )}
      <div>
        {message}
        <div className="flex flex-wrap gap-3">
          <Button size="xl" disabled={sending} onClick={submit}>
            Show what to fix
          </Button>
          <Button variant="outline" size="xl" onClick={restart}>
            Start again
          </Button>
        </div>
      </div>
    </div>
  );
}
