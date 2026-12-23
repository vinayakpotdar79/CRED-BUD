import { Router } from "express";
import { loadUser, requireUser } from "../auth/auth.middleware.js";
import { getDisputes, patchDispute, postDispute } from "./disputes.controller.js";

export const disputesRouter = Router()
  .use(loadUser)
  .get("/", getDisputes)
  .post("/", requireUser, postDispute)
  .patch("/:id", requireUser, patchDispute);
