import type { RequestHandler } from "express";
import { todayInIndia } from "../../shared/format.js";
import { clearSessionCookie } from "../auth/auth.middleware.js";
import { actionIdSchema, budgetSchema, doneSchema, numbersSchema } from "./profile.schema.js";
import { deleteAccount, getAccount, saveBudget, saveNumbers, setDone } from "./profile.service.js";

export const getMe: RequestHandler = async (_req, res) => {
  res.json(res.locals.user ? await getAccount(res.locals.user) : { email: null, own: null });
};

export const parseNumbers: RequestHandler = (req, res, next) => {
  res.locals.numbers = numbersSchema.parse(req.body);
  next();
};

export const putNumbers: RequestHandler = async (_req, res) => {
  await saveNumbers(res.locals.user.id, res.locals.numbers, todayInIndia());
  res.json(await getAccount(res.locals.user));
};

export const putBudget: RequestHandler = async (req, res) => {
  await saveBudget(res.locals.user.id, budgetSchema.parse(req.body).budget);
  res.status(204).end();
};

export const putAction: RequestHandler = async (req, res) => {
  await setDone(res.locals.user.id, actionIdSchema.parse(req.params.id), doneSchema.parse(req.body).done);
  res.status(204).end();
};

export const deleteMe: RequestHandler = async (_req, res) => {
  await deleteAccount(res.locals.user.id);
  clearSessionCookie(res);
  res.status(204).end();
};
