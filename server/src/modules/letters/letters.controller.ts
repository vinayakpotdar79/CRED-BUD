import type { RequestHandler } from "express";
import { letterSchema } from "./letters.schema.js";
import { letter } from "./letters.service.js";

export const postLetter: RequestHandler = (req, res) => {
  res.json(letter(letterSchema.parse(req.body)));
};
