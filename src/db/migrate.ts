import type { Sql } from "postgres";
import { MIGRATIONS } from "./migrations";

/**
 * Applies MIGRATIONS in order, once each (tracked in _migrations), then syncs the
 * registration window into event_config. Everything runs in one transaction under
 * an advisory lock, so concurrent cold starts and the build step can't collide.
 */
export async function migrate(sql: Sql, opts: { opensAt?: string; closesAt?: string } = {}) {
  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(4242)`;
    await tx`create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())`;
    const done = new Set((await tx<{ name: string }[]>`select name from _migrations`).map((r) => r.name));
    const applied: string[] = [];
    for (const m of MIGRATIONS) {
      if (done.has(m.name)) continue;
      await tx.unsafe(m.sql);
      await tx`insert into _migrations (name) values (${m.name})`;
      applied.push(m.name);
    }
    await tx`update event_config set opens_at = ${opts.opensAt || null}, closes_at = ${opts.closesAt || null} where id = 1`;
    return applied;
  });
}

/** True when the latest migration has been applied. */
export async function schemaReady(sql: Sql): Promise<boolean> {
  const [t] = await sql<{ ok: boolean }[]>`select to_regclass('public._migrations') is not null as ok`;
  if (!t.ok) return false;
  const [r] = await sql<{ ok: boolean }[]>`select exists (select 1 from _migrations where name = ${MIGRATIONS[MIGRATIONS.length - 1].name}) as ok`;
  return r.ok;
}
