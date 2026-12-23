import { Router } from "express";
import { loadUser, requireUser, userOrGuest } from "../auth/auth.middleware.js";
import { deleteMe, getMe, parseNumbers, putAction, putBudget, putNumbers } from "./profile.controller.js";

export const profileRouter = Router()
  .use(loadUser)
  .get("/", getMe)
  // Validate before creating a guest, so bad input leaves no empty accounts.
  .put("/numbers", parseNumbers, userOrGuest, putNumbers)
  .put("/budget", requireUser, putBudget)
  .put("/actions/:id", requireUser, putAction)
  .delete("/", requireUser, deleteMe);
