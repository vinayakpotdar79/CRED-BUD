import { Button } from "@/components/ui/button";
import { ISSUES } from "@/lib/constants";
import { shortDate } from "@/lib/format";
import type { Dispute } from "@/lib/types";
import { cn } from "@/lib/utils";

function describe({ status, sentOn, daysSinceSent, overdue }: Dispute): string {
  if (status === "resolved") return "Resolved";
  if (status === "draft" || !sentOn) return "Not sent yet";
  if (overdue) return `Sent ${daysSinceSent} days ago. Past 30 days, so ask about compensation.`;
  return `Sent ${shortDate(sentOn)}. Day ${daysSinceSent} of 30.`;
}

export function DisputeTracker({ disputes, onStatus }: { disputes: Dispute[]; onStatus: (id: string, status: Dispute["status"]) => void }) {
  if (disputes.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold">Disputes you are tracking</h2>
      <ul className="panel mt-4 divide-y">
        {disputes.map((dispute) => (
          <li key={dispute.id} className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div>
              <p className="text-lg font-semibold">{dispute.account}</p>
              <p className="text-muted-foreground">
                {dispute.bureau}. {ISSUES.find((i) => i.value === dispute.issue)?.label}
              </p>
              <p className={cn("mt-1 font-medium", dispute.overdue ? "text-coral-deep" : dispute.status === "resolved" ? "text-good" : "text-watch")}>{describe(dispute)}</p>
              {dispute.status === "sent" && dispute.daysSinceSent !== null && (
                <div className="mt-2 h-2 w-60 max-w-full overflow-hidden rounded-full bg-border" aria-hidden>
                  <div className={cn("h-full rounded-full", dispute.overdue ? "bg-coral" : "bg-amber")} style={{ width: `${Math.min((dispute.daysSinceSent / 30) * 100, 100)}%` }} />
                </div>
              )}
            </div>
            {dispute.status === "draft" && (
              <Button size="xl" onClick={() => onStatus(dispute.id, "sent")}>
                I have sent it
              </Button>
            )}
            {dispute.status === "sent" && (
              <Button variant="outline" size="xl" onClick={() => onStatus(dispute.id, "resolved")}>
                It is resolved
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
