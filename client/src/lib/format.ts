const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export const inr = (value: number) => rupees.format(value);

const trimmed = (value: number, digits: number) => String(Number(value.toFixed(digits)));

/** 1250000 becomes ₹12.5 lakh, 5000000 becomes ₹50 lakh. */
export function inrShort(value: number): string {
  if (value >= 10_000_000) return `₹${trimmed(value / 10_000_000, 2)} crore`;
  if (value >= 100_000) return `₹${trimmed(value / 100_000, 1)} lakh`;
  return inr(value);
}

export const shortDate = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`));
