/** Lenders report to bureaus as on the 9th, 16th, 23rd and last day of each month. */
const PAYMENT_BUFFER_DAYS = 2;
const DAY_MS = 86_400_000;

const iso = (date: Date) => date.toISOString().slice(0, 10);

export function reportingDates(year: number, monthIndex: number): Date[] {
  const last = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return [9, 16, 23, last].map((day) => new Date(Date.UTC(year, monthIndex, day)));
}

/** First reporting date that still leaves time for a payment to reflect. */
export function reportingCycle(today: string) {
  const start = new Date(`${today}T00:00:00Z`);
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth();
  const next = [...reportingDates(year, month), ...reportingDates(year, month + 1)].find(
    (date) => date.getTime() - PAYMENT_BUFFER_DAYS * DAY_MS >= start.getTime(),
  )!;
  const payBy = new Date(next.getTime() - PAYMENT_BUFFER_DAYS * DAY_MS);

  return {
    today,
    reportingDate: iso(next),
    payBy: iso(payBy),
    daysLeft: Math.round((payBy.getTime() - start.getTime()) / DAY_MS),
    monthDates: reportingDates(next.getUTCFullYear(), next.getUTCMonth()).map(iso),
  };
}
