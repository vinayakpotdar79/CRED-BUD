import { describe, expect, it } from "vitest";
import { timeline } from "./check-ins.service.js";

const base = { score: 700, utilisation: 60, cardBalance: 60_000, overdueAmount: 0, missedPayments: 0, enquiries: 1 };

describe("timeline", () => {
  it("lists newest first with what changed", () => {
    const [latest, first] = timeline([
      { ...base, day: "2026-12-01", score: 715, utilisation: 40, cardBalance: 40_000, enquiries: 2 },
      { ...base, day: "2026-11-01" },
    ]);
    expect(latest).toMatchObject({ day: "2026-12-01", scoreChange: 15 });
    expect(latest!.changes.map((c) => [c.field, c.better])).toEqual([
      ["utilisation", true],
      ["cardBalance", true],
      ["enquiries", false],
    ]);
    expect(first).toMatchObject({ scoreChange: null, changes: [] });
  });
});
