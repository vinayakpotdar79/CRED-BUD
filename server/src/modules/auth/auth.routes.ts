import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { postLogin, postLogout, postRegister } from "./auth.controller.js";
import { loadUser, requireUser } from "./auth.middleware.js";

const guessLimit = rateLimit({
  windowMs: 15 * 60_000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

export const authRouter = Router()
  .use(loadUser)
  .post("/register", guessLimit, requireUser, postRegister)
  .post("/login", guessLimit, postLogin)
  .post("/logout", postLogout);
