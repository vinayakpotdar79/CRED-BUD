import type { RequestHandler } from "express";
import { clearSessionCookie, readToken, startSession } from "./auth.middleware.js";
import { credentialsSchema } from "./auth.schema.js";
import { deleteGuest, endSession, login, register } from "./auth.service.js";

export const postRegister: RequestHandler = async (req, res) => {
  await register(res.locals.user.id, credentialsSchema.parse(req.body));
  res.status(204).end();
};

export const postLogin: RequestHandler = async (req, res) => {
  const previous = res.locals.user;
  const user = await login(credentialsSchema.parse(req.body));
  const token = readToken(req);
  if (token) await endSession(token);
  if (previous && previous.id !== user.id) await deleteGuest(previous.id);
  await startSession(res, user.id);
  res.status(204).end();
};

export const postLogout: RequestHandler = async (req, res) => {
  const token = readToken(req);
  if (token) await endSession(token);
  clearSessionCookie(res);
  res.status(204).end();
};
