import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // No .env file on hosts: variables come from the environment.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need a direct connection. The app itself uses the pooled DATABASE_URL.
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "" },
});
