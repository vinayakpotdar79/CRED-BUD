import { Router } from "express";
import { getPersonas } from "./personas.controller.js";

export const personasRouter = Router().get("/", getPersonas);
