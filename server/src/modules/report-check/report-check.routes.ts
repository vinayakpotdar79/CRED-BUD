import { Router } from "express";
import { postReportCheck } from "./report-check.controller.js";

export const reportCheckRouter = Router().post("/", postReportCheck);
