import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "Set DATABASE_URL. See server/.env.example."),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  /** Optional. Without it, plan explanations are switched off. */
  GROQ_API_KEY: z.string().trim().optional(),
  GROQ_MODEL: z.string().trim().min(1).default("openai/gpt-oss-120b"),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(1),
});

export const env = schema.parse(process.env);
export const isProduction = env.NODE_ENV === "production";
