import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../app.js";
import { hasPersonalId } from "../../shared/pii.js";
import type { ReportAccount } from "./report-check.schema.js";
import { checkReport } from "./report-check.service.js";

const fine: ReportAccount = { lender: "HDFC Bank", type: "Credit card", closed: false, balance: 20_000, limit: 100_000, overdue: 0, lateMonths: 0 };
const check = (...accounts: Partial<ReportAccount>[]) => checkReport({ accounts: accounts.map((a) => ({ ...fine, ...a })), spotted: [] }).findings;

describe("checkReport", () => {
  it("finds nothing in a clean account, or one with unknown amounts", () => {
    expect(check({})).toEqual([]);
    expect(check({ balance: null, limit: null, overdue: null })).toEqual([]);
  });

  it.each([
    ["closed with a balance", { closed: true }, "wrong-balance"],
    ["balance above limit", { balance: 120_000 }, "wrong-balance"],
    ["overdue amount", { overdue: 500 }, "wrong-late-payment"],
    ["late months", { lateMonths: 2 }, "wrong-late-payment"],
  ])("flags %s once, as unconfirmed", (_name, change, issue) => {
    expect(check(change)).toMatchObject([{ issue, confirmed: false }]);
  });

  it("flags a repeated account, but not two cards with different limits", () => {
    expect(check({}, { lender: "HDFC BANK" })).toMatchObject([{ issue: "duplicate", title: "Listed 2 times with the same amount" }]);
    expect(check({}, { limit: 200_000 })).toEqual([]);
    expect(check({ limit: null }, { limit: null })).toEqual([]);
  });

  it("puts urgent and confirmed problems first, without repeating them", () => {
    const { findings } = checkReport({
      accounts: [{ ...fine, balance: 120_000 }, { ...fine, lender: "Axis Bank", lateMonths: 1 }],
      spotted: [
        { issue: "closed-shown-open", account: "SBI, personal loan" },
        { issue: "not-mine", account: "Bajaj Finance, consumer loan" },
        { issue: "wrong-balance", account: "HDFC Bank, credit card" },
      ],
    });
    expect(findings.map((f) => f.issue)).toEqual(["not-mine", "wrong-late-payment", "closed-shown-open", "wrong-balance"]);
  });
});

describe("personal IDs", () => {
  it.each(["ABCDE1234F", "abcde 1234 f", "98765 43210", "1234-5678-9012", "01/02/1990", "me@example.com", "Loan 50100012345678"])("catches %s", (text) => {
    expect(hasPersonalId(text)).toBe(true);
  });
  it.each(["HDFC Bank, credit card", "5paisa", "Card ending 1234", "L&T Finance 2023"])("allows %s", (text) => {
    expect(hasPersonalId(text)).toBe(false);
  });
});

describe("POST /api/report-check", () => {
  const app = createApp();
  const send = (body: object) => request(app).post("/api/report-check").send(body);

  it("returns findings", async () => {
    const res = await send({ accounts: [{ ...fine, closed: true }], spotted: [] }).expect(200);
    expect(res.body.findings).toHaveLength(1);
  });

  it("rejects personal IDs and extra fields, without repeating the value", async () => {
    const pan = await send({ accounts: [{ ...fine, lender: "ABCDE1234F" }], spotted: [] }).expect(400);
    expect(JSON.stringify(pan.body)).not.toContain("ABCDE1234F");
    await send({ accounts: [{ ...fine, pan: "x" }], spotted: [] }).expect(400);
    await send({ accounts: [], spotted: [{ issue: "not-mine", account: "Loan 9876543210" }] }).expect(400);
    await send({ accounts: [{ ...fine, balance: 9_876_543_210 }], spotted: [] }).expect(400);
  });

  it.each(["duplicate", "unknown-enquiry", "wrong-personal-details"])("has a letter for %s", async (issue) => {
    const res = await request(app).post("/api/letters").send({ type: "dispute", name: "A", bureau: "Equifax", account: "Axis Bank", issue }).expect(200);
    expect(res.body.body).not.toContain("undefined");
  });

  it("keeps account numbers out of letters", async () => {
    await request(app).post("/api/letters").send({ type: "dispute", name: "A", bureau: "Equifax", account: "50100012345678", issue: "not-mine" }).expect(400);
  });
});
