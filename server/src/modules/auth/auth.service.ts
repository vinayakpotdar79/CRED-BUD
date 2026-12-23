import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { db } from "../../db/client.js";
import { Prisma } from "../../generated/prisma/client.js";
import { HttpError } from "../../shared/http.js";
import type { Credentials } from "./auth.schema.js";

export const SESSION_DAYS = 60;
const DAY_MS = 86_400_000;
const KEY_LENGTH = 64;
const derive = promisify<string, Buffer, number, Buffer>(scrypt);

const sessionId = (token: string) => createHash("sha256").update(token).digest("hex");

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt, KEY_LENGTH)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt = "", hash = ""] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = await derive(password, Buffer.from(salt, "hex"), KEY_LENGTH);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db.session.create({
    data: { id: sessionId(token), userId, expiresAt: new Date(Date.now() + SESSION_DAYS * DAY_MS) },
  });
  return token;
}

export async function findSessionUser(token: string) {
  const session = await db.session.findUnique({ relationLoadStrategy: "join", where: { id: sessionId(token) }, include: { user: true } });
  return session && session.expiresAt > new Date() ? session.user : null;
}

export const createGuest = () => db.user.create({ data: {} });

export const endSession = (token: string) => db.session.deleteMany({ where: { id: sessionId(token) } });

/** Turns the current guest into an account that can sign in elsewhere. */
export async function register(userId: string, { email, password }: Credentials) {
  const passwordHash = await hashPassword(password);
  try {
    const { count } = await db.user.updateMany({ where: { id: userId, email: null }, data: { email, passwordHash } });
    if (count === 0) throw new HttpError(409, "This account already has an email.");
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new HttpError(409, "That email already has an account. Sign in instead.");
    }
    throw error;
  }
}

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = hashPassword(randomBytes(16).toString("hex"));

export async function login({ email, password }: Credentials) {
  const user = await db.user.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash ?? (await DUMMY_HASH));
  if (!user || !valid) throw new HttpError(401, "Email or password is incorrect.");
  return user;
}

/** Guests cannot sign back in, so their data would be stranded once they switch account. */
export const deleteGuest = (userId: string) => db.user.deleteMany({ where: { id: userId, email: null } });
