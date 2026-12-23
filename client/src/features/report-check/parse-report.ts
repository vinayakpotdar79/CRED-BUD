import { hasPersonalId } from "@/lib/pii";
import type { ReportAccount } from "@/lib/types";

/** A piece of text and where it starts on the page. */
export interface Cell {
  text: string;
  x: number;
}
export type Line = Cell[];

/**
 * Only these fields are ever read out of a report. Everything else, including
 * PAN, name, address, phone and account number, is left behind in this function.
 */
const WANTED = {
  lender: "MEMBER NAME",
  type: "ACCOUNT TYPE",
  closed: "(?:DATE )?CLOSED(?: DATE)?",
  balance: "CURRENT BALANCE",
  limit: "CREDIT LIMIT|SANCTIONED AMOUNT",
  overdue: "(?:AMOUNT )?OVERDUE(?: AMOUNT)?",
  history: "DAYS PAST DUE",
};
/** Known labels we skip. Naming them stops one from being read as another field's value. */
const SKIPPED =
  "ACCOUNT NUMBER|OWNERSHIP|(?:DATE )?OPENED(?:/DISBURSED)?|DATE OPENED|(?:DATE OF )?LAST PAYMENT|(?:DATE )?REPORTED|HIGH CREDIT|CASH LIMIT|EMI|RATE OF INTEREST|INTEREST RATE|REPAYMENT TENURE|PAYMENT (?:FREQUENCY|HISTORY|START|END)|COLLATERAL|WRITTEN|SETTLEMENT|SUIT|CREDIT FACILITY|ENQUIR|DATE OF ENQUIRY|STATUS|DATES|AMOUNTS|END OF";

const ALL = [...Object.values(WANTED), SKIPPED].join("|");
const startsWithLabel = new RegExp(`^(?:${ALL})`, "i");
const nextLabel = new RegExp(`\\s+(?=(?:${ALL})[^:]{0,20}:)`, "i");

const TYPES: [RegExp, ReportAccount["type"]][] = [
  [/CREDIT CARD/i, "Credit card"],
  [/HOUSING|HOME/i, "Home loan"],
  [/BUSINESS|COMMERCIAL|MUDRA/i, "Business loan"],
  [/PERSONAL/i, "Personal loan"],
  [/AUTO|VEHICLE|WHEELER|\bCAR\b/i, "Vehicle loan"],
  [/GOLD/i, "Gold loan"],
  [/EDUCATION/i, "Education loan"],
  [/CONSUMER/i, "Consumer loan"],
];

function money(text: string): number | null {
  const plain = text.replace(/₹|Rs\.?|INR|,|\s/gi, "");
  if (!/^-?\d{1,9}(\.\d+)?$/.test(plain)) return null;
  const value = Math.max(Math.round(Number(plain)), 0);
  return value <= 100_000_000 ? value : null;
}

function lenderName(text: string): string | null {
  const name = text.replace(/[^\p{L}\d &.,'()-]/gu, "").trim().slice(0, 40);
  return /\p{L}{2}/u.test(name) && !hasPersonalId(name) ? name : null;
}

const accountType = (text: string) => (/\p{L}{3}/u.test(text) ? (TYPES.find(([pattern]) => pattern.test(text))?.[1] ?? "Other account") : null);
const isDate = (text: string) => (/^\d{1,2}[-/. ](\d{1,2}|[a-z]{3})[-/. ]\d{2,4}$/i.test(text.trim()) ? true : null);

/** The value beside a label, or under it when the report uses a header row. */
function read<T>(lines: Line[], label: string, parse: (text: string) => T | null): T | null {
  const pattern = new RegExp(`^(?:${label})[^:\\d]*:?\\s*`, "i");
  const starts = new RegExp(`^(?:${label})`, "i");

  const labels = lines.flatMap((line, row) => line.flatMap((cell, column) => (starts.test(cell.text) ? [{ line, row, cell, column }] : [])));
  for (const { line, row, cell: { text, x }, column } of labels) {
    const inside = text.includes(":") ? text.slice(text.indexOf(":") + 1) : text.replace(pattern, "");
    const below = (lines[row + 1] ?? []).filter((cell) => Math.abs(cell.x - x) < 30).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];

    for (const candidate of [inside, line[column + 1]?.text, below?.text]) {
      if (!candidate?.trim() || startsWithLabel.test(candidate.trim())) continue;
      const value = parse(candidate.trim());
      if (value !== null) return value;
    }
  }
  return null;
}

/** Months marked late: 030 means 30 days past due. SUB, DBT, LSS and SMA are bad-loan marks. */
function lateMonths(lines: Line[]): number {
  const starts = new RegExp(`^(?:${WANTED.history})`, "i");
  const from = lines.findIndex((line) => line.some((cell) => starts.test(cell.text)));
  if (from < 0) return 0;

  let late = 0;
  for (const line of lines.slice(from + 1)) {
    if (line.some((cell) => startsWithLabel.test(cell.text))) break;
    for (const mark of line.flatMap((cell) => cell.text.split(/\s+/))) {
      if ((/^\d{3}$/.test(mark) && Number(mark) > 0) || /^(SUB|DBT|LSS|SMA)$/.test(mark)) late++;
    }
  }
  return Math.min(late, 36);
}

/** Returns null when this is not a CIBIL layout we can read. */
export function parseReport(input: Line[]): ReportAccount[] | null {
  if (!input.some((line) => line.some((cell) => /CIBIL/i.test(cell.text)))) return null;
  const lines = input.map((line) => line.flatMap(({ text, x }) => text.split(new RegExp(nextLabel, "gi")).map((part) => ({ text: part.trim(), x }))));

  const isLender = new RegExp(`^(?:${WANTED.lender})`, "i");
  const starts = lines.flatMap((line, i) => (line.some((cell) => isLender.test(cell.text)) ? [i] : []));

  const accounts = starts.flatMap((start, i): ReportAccount[] => {
    const block = lines.slice(start, starts[i + 1]);
    const type = read(block, WANTED.type, accountType);
    // Enquiries also name a lender, but have no account type.
    if (!type) return [];
    return [
      {
        lender: read(block, WANTED.lender, lenderName) ?? "",
        type,
        closed: read(block, WANTED.closed, isDate) ?? false,
        balance: read(block, WANTED.balance, money),
        limit: read(block, WANTED.limit, money),
        overdue: read(block, WANTED.overdue, money),
        lateMonths: lateMonths(block),
      },
    ];
  });
  return accounts.length ? accounts.slice(0, 40) : null;
}
