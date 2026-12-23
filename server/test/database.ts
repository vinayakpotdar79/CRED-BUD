import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const PORT = 54329;

/** Runs the real migrations on an in-memory Postgres, so tests never touch Neon. */
export default async function setup() {
  const database = await PGlite.create();
  const folder = new URL("../prisma/migrations/", import.meta.url);
  for (const name of readdirSync(folder, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()) {
    await database.exec(readFileSync(new URL(`${name}/migration.sql`, folder), "utf8"));
  }
  const server = new PGLiteSocketServer({ db: database, port: PORT, host: "127.0.0.1" });
  await server.start();

  process.env.DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${PORT}/postgres?sslmode=disable`;
  process.env.DB_POOL_MAX = "1";
  process.env.TRUST_PROXY_HOPS = "0";

  return async () => {
    await server.stop();
    await database.close();
  };
}
