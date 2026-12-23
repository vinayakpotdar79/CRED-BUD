import { readFileSync } from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { describe, expect, it } from "vitest";
import { parseReport, type Line } from "./parse-report";
import { toLines } from "./pdf-text";
import { hasPersonalId } from "@/lib/pii";

const line = (...cells: [number, string][]): Line => cells.map(([x, text]) => ({ x, text }));
const title = line([40, "CIBIL report"]);

describe("the sample PDF", async () => {
  const pdf = await getDocument({ data: new Uint8Array(readFileSync("public/sample-credit-report.pdf")), verbosity: 0 }).promise;
  const lines: Line[] = [];
  for (let n = 1; n <= pdf.numPages; n++) lines.push(...toLines((await (await pdf.getPage(n)).getTextContent()).items.filter((i) => "str" in i)));
  const accounts = parseReport(lines)!;

  it("reads every account", () => {
    expect(accounts.map((a) => a.lender)).toEqual(["HDFC BANK", "AXIS BANK", "STATE BANK OF INDIA", "BAJAJ FINANCE LTD", "ICICI BANK", "ICICI BANK"]);
    expect(accounts[1]).toEqual({ lender: "AXIS BANK", type: "Credit card", closed: false, balance: 86_500, limit: 80_000, overdue: 4_200, lateMonths: 2 });
    expect(accounts[3]).toMatchObject({ type: "Consumer loan", closed: true, balance: 12_300 });
    expect(accounts[5].lateMonths).toBe(0);
  });

  it("leaves every personal detail behind", () => {
    const source = lines.flat().map((c) => c.text).join(" ");
    const kept = JSON.stringify(accounts);
    for (const secret of ["ABCDE1234F", "SAMPLE PERSON", "9876543210", "sample.person@example.com", "01-01-1990", "EXAMPLE STREET", "50100012345670"]) {
      expect(source).toContain(secret);
      expect(kept).not.toContain(secret);
    }
  });
});

describe("parseReport", () => {
  it("reads a header row with values under it", () => {
    const accounts = parseReport([
      title,
      line([40, "Member Name"], [200, "Account Type"], [360, "Account Number"]),
      line([40, "KOTAK BANK"], [200, "Auto Loan"], [360, "9988776655443"]),
      line([40, "Sanctioned Amount"], [200, "Current Balance"], [360, "Overdue"]),
      line([40, "₹5,00,000"], [200, "₹2,10,000"], [360, "-"]),
    ]);
    expect(accounts).toEqual([{ lender: "KOTAK BANK", type: "Vehicle loan", closed: false, balance: 210_000, limit: 500_000, overdue: null, lateMonths: 0 }]);
  });

  it("splits labels that share one piece of text", () => {
    const [account] = parseReport([title, line([40, "MEMBER NAME: YES BANK ACCOUNT TYPE: GOLD LOAN ACCOUNT NUMBER: 123456789012"])])!;
    expect(account).toMatchObject({ lender: "YES BANK", type: "Gold loan" });
  });

  it("drops a personal ID found where the lender should be", () => {
    const [account] = parseReport([title, line([40, "MEMBER NAME: ABCDE1234F"]), line([40, "ACCOUNT TYPE: CREDIT CARD"])])!;
    expect(account.lender).toBe("");
  });

  it("gives up on other documents", () => {
    expect(parseReport([line([40, "Electricity bill"])])).toBeNull();
    expect(parseReport([title, line([40, "No accounts here"])])).toBeNull();
  });
});

describe("hasPersonalId", () => {
  it.each(["ABCDE1234F", "98765 43210", "1234-5678-9012", "01/02/1990", "me@upi"])("catches %s", (text) => expect(hasPersonalId(text)).toBe(true));
  it.each(["HDFC Bank, credit card", "5paisa", "Card ending 1234"])("allows %s", (text) => expect(hasPersonalId(text)).toBe(false));
});
