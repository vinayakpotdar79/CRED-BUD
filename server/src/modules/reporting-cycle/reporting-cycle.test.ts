import { describe, expect, it } from "vitest";
import { reportingCycle } from "./reporting-cycle.service.js";

describe("reporting cycle", () => {
  it("picks the next date with time to pay", () => {
    expect(reportingCycle("2026-12-19")).toMatchObject({ reportingDate: "2026-12-23", payBy: "2026-12-21", daysLeft: 2 });
  });

  it("skips a date that is too close", () => {
    expect(reportingCycle("2026-12-22").reportingDate).toBe("2026-12-31");
  });

  it("rolls into the next year", () => {
    expect(reportingCycle("2026-12-31").reportingDate).toBe("2027-01-09");
  });

  it("uses the real month end in February", () => {
    expect(reportingCycle("2027-02-24").reportingDate).toBe("2027-02-28");
  });
});
