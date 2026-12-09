import fs from "node:fs";
import path from "node:path";
import type { Sql } from "postgres";

/**
 * Applies src/db/migrations/*.sql in order, once each (tracked in _migrations),
 * then syncs the registration window from env into event_config.
 */
export async function migrate(sql: Sql, opts: { opensAt?: string; closesAt?: string } = {}) {
  const dir = path.join(process.cwd(), "src/db/migrations");
  await sql`create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set((await sql<{ name: string }[]>`select name from _migrations`).map((r) => r.name));
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const applied: string[] = [];
  for (const f of files) {
    if (done.has(f)) continue;
    const body = fs.readFileSync(path.join(dir, f), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`insert into _migrations (name) values (${f})`;
    });
    applied.push(f);
  }
  await sql`update event_config set opens_at = ${opts.opensAt || null}, closes_at = ${opts.closesAt || null} where id = 1`;
  return applied;
}
