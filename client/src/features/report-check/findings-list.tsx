import { CircleAlert, CircleCheck, FileWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Finding } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  findings: Finding[];
  onWrite: (finding: Finding) => void;
  onDismiss: (finding: Finding) => void;
  onRestart: () => void;
}

export function FindingsList({ findings, onWrite, onDismiss, onRestart }: Props) {
  const count = findings.length;
  return (
    <section aria-live="polite">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{count === 0 ? "Nothing to dispute" : count === 1 ? "1 thing to look at" : `${count} things to look at`}</h2>
          {count > 0 && <p className="text-muted-foreground">Most urgent first. Disputing with a bureau is free.</p>}
        </div>
        <Button variant="outline" size="xl" onClick={onRestart}>
          Start again
        </Button>
      </div>
      {count === 0 ? (
        <div className="panel flex items-center gap-4 p-6">
          <CircleCheck className="size-10 shrink-0 text-good" aria-hidden />
          <p>We found no problem in what you checked. Look again when your next report is out, and check your reports from the other bureaus too.</p>
        </div>
      ) : (
        <ul className="panel divide-y">
          {findings.map((finding) => {
            const high = finding.urgency === "High";
            return (
              <li key={`${finding.issue}|${finding.account}|${finding.title}`} className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="flex gap-4">
                  <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", high ? "bg-coral-soft text-coral-deep" : "bg-amber-soft text-watch")}>
                    <CircleAlert className="size-6" aria-hidden />
                  </span>
                  <div>
                    <p className="text-lg font-semibold">{finding.title}</p>
                    <p className="font-medium">
                      {finding.account}
                      <span className={cn("ml-2 inline-block rounded-full px-2.5 py-0.5 text-sm", high ? "bg-coral-soft text-coral-deep" : "bg-amber-soft text-watch")}>{high ? "Do first" : "Do next"}</span>
                    </p>
                    <p className="mt-1 max-w-prose text-muted-foreground">{finding.detail}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="xl" onClick={() => onWrite(finding)}>
                    <FileWarning /> Write the letter
                  </Button>
                  {!finding.confirmed && (
                    <Button variant="outline" size="xl" onClick={() => onDismiss(finding)}>
                      It is correct
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
