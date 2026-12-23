import type { RequestHandler } from "express";
import { timeline } from "../check-ins/check-ins.service.js";
import { PERSONAS } from "./personas.data.js";

const response = PERSONAS.map(({ history, ...persona }) => ({ ...persona, timeline: timeline(history) }));

export const getPersonas: RequestHandler = (_req, res) => {
  res.json(response);
};
