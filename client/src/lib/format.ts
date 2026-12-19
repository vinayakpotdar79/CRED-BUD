const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export const inr = (value: number) => rupees.format(value);

/** 1250000 becomes ₹12.5 lakh. */
export function inrShort(value: number): string {
  if (value >= 10_000_000) return `₹${(value / 10_000_000).toFixed(2)} crore`;
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(1)} lakh`;
  return inr(value);
}

export const shortDate = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`));
