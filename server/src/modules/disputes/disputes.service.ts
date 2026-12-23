import { db } from "../../db/client.js";
import { HttpError } from "../../shared/http.js";
import type { NewDispute, Status } from "./disputes.schema.js";

const RESOLUTION_DAYS = 30;
const MAX_DISPUTES = 50;

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export async function listDisputes(userId: string, today: string) {
  const rows = await db.dispute.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, omit: { userId: true, createdAt: true } });
  return rows.map((row) => {
    const daysSinceSent = row.sentOn ? daysBetween(row.sentOn, today) : null;
    return { ...row, daysSinceSent, overdue: row.status === "sent" && daysSinceSent !== null && daysSinceSent > RESOLUTION_DAYS };
  });
}

export async function addDispute(userId: string, input: NewDispute) {
  if ((await db.dispute.count({ where: { userId } })) >= MAX_DISPUTES) throw new HttpError(409, "You have reached the limit of saved disputes.");
  await db.dispute.create({ data: { userId, ...input } });
}

export async function setStatus(userId: string, id: string, status: Status, today: string) {
  // The clock starts once. Resolving keeps the sent date.
  const sentOn = status === "sent" ? { sentOn: today } : status === "draft" ? { sentOn: null } : {};
  const { count } = await db.dispute.updateMany({ where: { id, userId }, data: { status, ...sentOn } });
  if (count === 0) throw new HttpError(404, "Dispute not found.");
}
