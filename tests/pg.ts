import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import postgres from "postgres";
import { migrate } from "../src/db/migrate";

/** Throwaway local Postgres for integration tests (no Docker, no network). */
export async function startPg() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mucraft-pg-"));
  const port = 54000 + Math.floor(Math.random() * 900);
  const pg = new EmbeddedPostgres({
    databaseDir: dir,
    user: "postgres",
    password: "pw",
    port,
    persistent: false,
    onLog: () => {},
    onError: () => {},
    autoRehydrateSymlinks: true,
  });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase("mucraft");
  const sql = postgres(`postgres://postgres:pw@localhost:${port}/mucraft`, { max: 40, onnotice: () => {} });
  await migrate(sql);
  return {
    sql,
    async reset() {
      await sql`truncate registrations, rate_limits`;
      await sql`update event_config set capacity = 60, opens_at = null, closes_at = null`;
    },
    async stop() {
      await sql.end();
      await pg.stop();
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}
