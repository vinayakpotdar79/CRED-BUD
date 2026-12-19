import type { RequestHandler } from "express";
import { PERSONAS } from "./personas.data.js";

export const getPersonas: RequestHandler = (_req, res) => {
  res.json(PERSONAS);
};
