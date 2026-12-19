import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { PERSONAS } from "./modules/personas/personas.data.js";

const app = createApp();

describe("API", () => {
  it.each(PERSONAS)("serves health and plan for $name", async ({ profile }) => {
    await request(app).post("/api/credit-health").send(profile).expect(200);
    const plan = await request(app).post("/api/action-plan").send(profile).expect(200);
    expect(plan.body.actions.length).toBeGreaterThan(0);
  });

  it("names the invalid field", async () => {
    const res = await request(app).post("/api/loan-cost").send({ loanAmount: 1, tenureYears: 20 }).expect(400);
    expect(res.body.details[0].field).toBe("loanAmount");
  });

  it("writes a dispute letter", async () => {
    const res = await request(app)
      .post("/api/letters")
      .send({ type: "dispute", name: "A", bureau: "Experian", account: "XX12", issue: "not-mine" })
      .expect(200);
    expect(res.body.body).toContain("₹100 per calendar day");
  });

  it("returns 400 for broken JSON and 404 for unknown routes", async () => {
    await request(app).post("/api/letters").set("Content-Type", "application/json").send("{bad").expect(400);
    await request(app).get("/api/nope").expect(404);
  });
});
