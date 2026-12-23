export interface Snapshot {
  day: string;
  score: number;
  utilisation: number;
  cardBalance: number;
  overdueAmount: number;
  missedPayments: number;
  enquiries: number;
}

export interface Change {
  field: "utilisation" | "cardBalance" | "overdueAmount" | "missedPayments" | "enquiries";
  from: number;
  to: number;
  better: boolean;
}

export interface TimelineEntry extends Snapshot {
  scoreChange: number | null;
  changes: Change[];
}

const FIELDS: Change["field"][] = ["utilisation", "cardBalance", "overdueAmount", "missedPayments", "enquiries"];

/** Newest first. Lists what else changed between check-ins. It does not claim a cause. */
export function timeline(snapshots: Snapshot[]): TimelineEntry[] {
  const ordered = [...snapshots].sort((a, b) => a.day.localeCompare(b.day));
  return ordered
    .map((entry, index) => {
      const previous = ordered[index - 1];
      return {
        ...entry,
        scoreChange: previous ? entry.score - previous.score : null,
        changes: previous
          ? FIELDS.filter((field) => entry[field] !== previous[field]).map((field) => ({
              field,
              from: previous[field],
              to: entry[field],
              // For every tracked field, lower is healthier.
              better: entry[field] < previous[field],
            }))
          : [],
      };
    })
    .reverse();
}
