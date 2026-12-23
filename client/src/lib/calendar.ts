const compact = (iso: string) => iso.replaceAll("-", "");

function nextDay(iso: string): string {
  return new Date(Date.parse(iso) + 86_400_000).toISOString().slice(0, 10);
}

/** All-day event with a 9 am reminder. No amounts: calendars are often shared. */
export function payByEvent(payBy: string): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ScoreToSavings//EN",
    "BEGIN:VEVENT",
    `UID:pay-by-${payBy}@scoretosavings`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART;VALUE=DATE:${compact(payBy)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(payBy))}`,
    "SUMMARY:Card payment day",
    "DESCRIPTION:Pay today so it can show in the next credit bureau report. Then tick it off in ScoreToSavings.",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Card payment day",
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function downloadPayByEvent(payBy: string) {
  const url = URL.createObjectURL(new Blob([payByEvent(payBy)], { type: "text/calendar" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: "card-payment-day.ics" });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
