import { Router } from "express";
import { postLetter } from "./letters.controller.js";

export const lettersRouter = Router().post("/", postLetter);
