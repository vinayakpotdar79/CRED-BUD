const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export const inr = (value: number) => rupees.format(value);
export const shortDate = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`));

/** Calendar date in India, as YYYY-MM-DD. */
export const todayInIndia = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
