import "server-only";
import postgres, { type Sql } from "postgres";
import { migrate, schemaReady } from "@/db/migrate";

declare global {
  var __mucraftSql: Sql | undefined;
  var __mucraftSchema: Promise<void> | undefined;
}

/** Lazily-created pool (one per serverless instance; reused across hot reloads in dev). */
export function getSql(): Sql {
  if (!globalThis.__mucraftSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    const local = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(url);
    globalThis.__mucraftSql = postgres(url, {
      max: 3,
      // transaction poolers (Neon, Supabase, PgBouncer) can't hold prepared statements
      prepare: false,
      // hosted Postgres needs TLS; honour an explicit sslmode in the URL if present
      ssl: /sslmode=/.test(url) || local ? undefined : "require",
      connect_timeout: 10,
      idle_timeout: 20,
      onnotice: () => {},
    });
  }
  return globalThis.__mucraftSql;
}

/**
 * The pool, with the schema guaranteed: if the build step couldn't migrate
 * (e.g. DATABASE_URL wasn't available at build time), the first request does.
 * Checked once per server instance.
 */
export async function db(): Promise<Sql> {
  const sql = getSql();
  globalThis.__mucraftSchema ??= (async () => {
    if (!(await schemaReady(sql))) {
      await migrate(sql, { opensAt: process.env.NEXT_PUBLIC_OPENS_AT, closesAt: process.env.NEXT_PUBLIC_CLOSES_AT });
    }
  })().catch((e) => {
    globalThis.__mucraftSchema = undefined; // retry on the next request
    throw e;
  });
  await globalThis.__mucraftSchema;
  return sql;
}

export function hasDatabase() {
  return !!process.env.DATABASE_URL;
}

/** Postgres/driver error → short, secret-free code for logs and /api/health. */
export function dbErrorCode(e: unknown): string {
  if (e instanceof Error && e.message === "DATABASE_URL is not set") return "DATABASE_URL_MISSING";
  const x = e as { code?: string; errno?: string } | null;
  return x?.code || x?.errno || (e instanceof Error ? e.name : "UNKNOWN");
}
