import type { CookieOptions, Request, RequestHandler, Response } from "express";
import { isProduction } from "../../config/env.js";
import { HttpError } from "../../shared/http.js";
import { SESSION_DAYS, createGuest, createSession, findSessionUser } from "./auth.service.js";

const COOKIE = "sts_session";
const OPTIONS: CookieOptions = { httpOnly: true, sameSite: "lax", secure: isProduction, path: "/" };

export function readToken(req: Request): string | undefined {
  const pair = req.headers.cookie?.split("; ").find((part) => part.startsWith(`${COOKIE}=`));
  return pair?.slice(COOKIE.length + 1);
}

export async function startSession(res: Response, userId: string) {
  res.cookie(COOKIE, await createSession(userId), { ...OPTIONS, maxAge: SESSION_DAYS * 86_400_000 });
}

export const clearSessionCookie = (res: Response) => res.clearCookie(COOKIE, OPTIONS);

/** Puts the signed-in user, or null, on `res.locals.user`. */
export const loadUser: RequestHandler = async (req, res, next) => {
  const token = readToken(req);
  res.locals.user = token ? await findSessionUser(token) : null;
  next();
};

export const requireUser: RequestHandler = (_req, res, next) => {
  if (!res.locals.user) throw new HttpError(401, "Add your numbers first.");
  next();
};

/** First save by a new visitor creates a guest account. No signup needed. */
export const userOrGuest: RequestHandler = async (_req, res, next) => {
  if (!res.locals.user) {
    res.locals.user = await createGuest();
    await startSession(res, res.locals.user.id);
  }
  next();
};
