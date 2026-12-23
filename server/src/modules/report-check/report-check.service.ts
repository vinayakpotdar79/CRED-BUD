import { inr } from "../../shared/format.js";
import type { ISSUES } from "../letters/letters.schema.js";
import type { ReportAccount, ReportCheckInput } from "./report-check.schema.js";

type Issue = (typeof ISSUES)[number];

export interface Finding {
  issue: Issue;
  account: string;
  urgency: "High" | "Medium";
  title: string;
  detail: string;
  /** False when only the numbers look odd and the person still has to confirm. */
  confirmed: boolean;
}

const SPOTTED: Record<Issue, Pick<Finding, "urgency" | "title" | "detail">> = {
  "not-mine": { urgency: "High", title: "An account that is not yours", detail: "It could be a mix-up or someone using your identity. Dispute it first, and tell the lender too." },
  "unknown-enquiry": { urgency: "High", title: "An enquiry you never made", detail: "Someone may have applied in your name. Ask the lender what was applied for." },
  "wrong-late-payment": { urgency: "High", title: "A late payment you paid on time", detail: "Keep the bank statement that shows the payment date." },
  "closed-shown-open": { urgency: "Medium", title: "A closed account shown as open", detail: "Keep the closure letter or no-dues certificate from the lender." },
  "wrong-balance": { urgency: "Medium", title: "A wrong balance or limit", detail: "Compare it with your statement for the same month. Reports can be a few weeks behind." },
  duplicate: { urgency: "Medium", title: "The same account listed twice", detail: "It makes you look like you owe more than you do." },
  "wrong-personal-details": { urgency: "Medium", title: "Wrong personal details", detail: "Wrong details can mix your report with someone else's. Have an ID proof ready to share with the bureau." },
};

const nameOf = ({ lender, type }: ReportAccount) => `${lender}, ${type.toLowerCase()}`;
const months = (n: number) => (n === 1 ? "1 late month" : `${n} late months`);

/** What looks odd in one account. The person decides whether it is wrong. */
function oddities(account: ReportAccount): Finding[] {
  const { closed, balance, limit, overdue, lateMonths } = account;
  const found: Finding[] = [];
  const add = (issue: Issue, urgency: Finding["urgency"], title: string, detail: string) =>
    found.push({ issue, account: nameOf(account), urgency, title, detail, confirmed: false });

  if (overdue || lateMonths) {
    const shown = [overdue ? `${inr(overdue)} overdue` : "", lateMonths ? months(lateMonths) : ""].filter(Boolean).join(" and ");
    add("wrong-late-payment", "High", `Shows ${shown}`, overdue ? "Did you pay on time? If yes, dispute it. If not, pay what is overdue first." : "Did you pay on time? If yes, dispute it. If not, the entry is correct and stays.");
  }
  if (closed && balance) {
    add("wrong-balance", "High", `Closed, but still shows ${inr(balance)}`, "A closed account should normally show no balance. Ask the lender for a no-dues certificate.");
  } else if (balance && limit && balance > limit) {
    add("wrong-balance", "Medium", `Balance ${inr(balance)} is above the limit of ${inr(limit)}`, "Compare both with your latest statement. Interest and fees can also cause this.");
  }
  return found;
}

function duplicates(accounts: ReportAccount[]): Finding[] {
  const seen = new Map<string, { account: ReportAccount; count: number }>();
  for (const account of accounts) {
    if (!account.limit) continue;
    const key = [account.lender.toLowerCase().replace(/[^a-z0-9]/g, ""), account.type, account.limit].join("|");
    seen.set(key, { account, count: (seen.get(key)?.count ?? 0) + 1 });
  }
  return [...seen.values()]
    .filter(({ count }) => count > 1)
    .map(({ account, count }) => ({
      issue: "duplicate",
      account: nameOf(account),
      urgency: "Medium",
      title: `Listed ${count} times with the same amount`,
      detail: "Do you really have more than one of these? If not, dispute the extra entry.",
      confirmed: false,
    }));
}

export function checkReport({ accounts, spotted }: ReportCheckInput) {
  const confirmed: Finding[] = spotted.map(({ issue, account }) => ({ issue, account, ...SPOTTED[issue], confirmed: true }));
  const already = new Set(confirmed.map((f) => `${f.issue}|${f.account}`));
  const odd = [...accounts.flatMap(oddities), ...duplicates(accounts)].filter((f) => !already.has(`${f.issue}|${f.account}`));

  const rank = (f: Finding) => (f.urgency === "High" ? 0 : 2) + (f.confirmed ? 0 : 1);
  return { findings: [...confirmed, ...odd].sort((a, b) => rank(a) - rank(b)) };
}
