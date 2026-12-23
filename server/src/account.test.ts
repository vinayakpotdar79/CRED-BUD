import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { db } from "./db/client.js";
import { todayInIndia } from "./shared/format.js";

const app = createApp();
const numbers = {
  score: 728,
  loanAmount: 5_000_000,
  tenureYears: 20,
  cards: [{ name: "HDFC", limit: 150_000, balance: 118_000 }],
  missedPayments: 0,
  overdueAmount: 0,
  enquiries: 1,
  oldestAccountYears: 4.5,
  hasSecuredLoan: true,
};

async function guest() {
  const agent = request.agent(app);
  await agent.put("/api/me/numbers").send(numbers).expect(200);
  return agent;
}

afterAll(() => db.$disconnect());

describe("account", () => {
  it("has nothing for a new visitor and creates nobody", async () => {
    const before = await db.user.count();
    const res = await request(app).get("/api/me").expect(200);
    expect(res.body).toEqual({ email: null, own: null });
    await request(app).put("/api/me/numbers").send({ ...numbers, score: 5 }).expect(400);
    expect(await db.user.count()).toBe(before);
  });

  it("saves numbers for a guest and keeps them", async () => {
    const agent = await guest();
    await agent.put("/api/me/budget").send({ budget: 20_000 }).expect(204);
    await agent.put("/api/me/actions/card-0").send({ done: true }).expect(204);
    const { own } = (await agent.get("/api/me").expect(200)).body;
    expect(own).toMatchObject({ budget: 20_000, done: ["card-0"], loanAmount: 5_000_000, profile: { score: 728, oldestAccountYears: 4.5 } });
    expect(own.timeline).toHaveLength(1);
  });

  it("keeps one check-in a day and restarts the plan on save", async () => {
    const agent = await guest();
    await agent.put("/api/me/actions/card-0").send({ done: true }).expect(204);
    const { own } = (await agent.put("/api/me/numbers").send({ ...numbers, score: 740 }).expect(200)).body;
    expect(own.timeline).toHaveLength(1);
    expect(own.timeline[0]).toMatchObject({ day: todayInIndia(), score: 740 });
    expect(own.done).toEqual([]);
  });

  it("signs in from a second browser with the same data", async () => {
    const agent = await guest();
    await agent.post("/api/auth/register").send({ email: "A@Example.com", password: "long enough" }).expect(204);
    const other = request.agent(app);
    await other.post("/api/auth/login").send({ email: "a@example.com", password: "wrong password" }).expect(401);
    await other.post("/api/auth/login").send({ email: "a@example.com", password: "long enough" }).expect(204);
    expect((await other.get("/api/me")).body).toMatchObject({ email: "a@example.com", own: { profile: { score: 728 } } });
    await other.post("/api/auth/logout").expect(204);
    expect((await other.get("/api/me")).body.own).toBeNull();
  });

  it("refuses an email that is taken", async () => {
    const [first, second] = [await guest(), await guest()];
    await first.post("/api/auth/register").send({ email: "b@example.com", password: "long enough" }).expect(204);
    await second.post("/api/auth/register").send({ email: "b@example.com", password: "long enough" }).expect(409);
  });

  it("rejects an expired session", async () => {
    const agent = await guest();
    await db.session.updateMany({ data: { expiresAt: new Date(0) } });
    expect((await agent.get("/api/me")).body.own).toBeNull();
  });

  it("does not store the raw token or password", async () => {
    const res = await request(app).put("/api/me/numbers").send(numbers).expect(200);
    const cookie = String(res.headers["set-cookie"]);
    expect(cookie).toContain("HttpOnly");
    const token = cookie.match(/sts_session=([^;]+)/)![1]!;
    expect(await db.session.findUnique({ where: { id: token } })).toBeNull();
    const user = await db.user.findFirst({ where: { email: "a@example.com" } });
    expect(user!.passwordHash).not.toContain("long enough");
  });
});

describe("disputes", () => {
  const dispute = { bureau: "Experian", account: "Old card", issue: "not-mine" };

  it("flags a sent dispute after day 30", async () => {
    const agent = await guest();
    const [created] = (await agent.post("/api/disputes").send(dispute).expect(201)).body;
    const [sent] = (await agent.patch(`/api/disputes/${created.id}`).send({ status: "sent" }).expect(200)).body;
    expect(sent).toMatchObject({ status: "sent", daysSinceSent: 0, overdue: false });
    await db.dispute.update({ where: { id: created.id }, data: { sentOn: "2026-01-01" } });
    expect((await agent.get("/api/disputes")).body[0].overdue).toBe(true);
  });

  it("hides one person's disputes from another", async () => {
    const [owner, stranger] = [await guest(), await guest()];
    const [created] = (await owner.post("/api/disputes").send(dispute).expect(201)).body;
    await stranger.patch(`/api/disputes/${created.id}`).send({ status: "resolved" }).expect(404);
    expect((await stranger.get("/api/disputes")).body).toEqual([]);
    await request(app).post("/api/disputes").send(dispute).expect(401);
  });
});

describe("delete my data", () => {
  it("removes everything linked to the person", async () => {
    const agent = await guest();
    await agent.post("/api/disputes").send({ bureau: "Equifax", account: "Loan", issue: "wrong-balance" }).expect(201);
    const { userId } = (await db.session.findFirstOrThrow({ orderBy: { expiresAt: "desc" } }))!;
    await agent.delete("/api/me").expect(204);
    const where = { where: { userId } };
    const left = [await db.profile.count(where), await db.checkIn.count(where), await db.dispute.count(where), await db.session.count(where), await db.card.count({ where: { profileId: userId } })];
    expect(left).toEqual([0, 0, 0, 0, 0]);
    expect((await agent.get("/api/me")).body.own).toBeNull();
  });
});
