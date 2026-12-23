import type { RequestHandler } from "express";
import { z } from "zod";
import { todayInIndia } from "../../shared/format.js";
import { newDisputeSchema, statusSchema } from "./disputes.schema.js";
import { addDispute, listDisputes, setStatus } from "./disputes.service.js";

export const getDisputes: RequestHandler = async (_req, res) => {
  res.json(res.locals.user ? await listDisputes(res.locals.user.id, todayInIndia()) : []);
};

export const postDispute: RequestHandler = async (req, res) => {
  await addDispute(res.locals.user.id, newDisputeSchema.parse(req.body));
  res.status(201).json(await listDisputes(res.locals.user.id, todayInIndia()));
};

export const patchDispute: RequestHandler = async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  await setStatus(res.locals.user.id, id, statusSchema.parse(req.body).status, todayInIndia());
  res.json(await listDisputes(res.locals.user.id, todayInIndia()));
};
