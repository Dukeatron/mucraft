import "server-only";
import postgres, { type Sql } from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@/db/schema";

declare global {
  var __mucraftSql: Sql | undefined;
}

/** Lazily-created pool (one per serverless instance; reused across hot reloads in dev). */
export function getSql(): Sql {
  if (!globalThis.__mucraftSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    // prepare:false keeps it compatible with transaction poolers (Neon, Supabase, PgBouncer).
    globalThis.__mucraftSql = postgres(url, { max: 3, prepare: false, idle_timeout: 20, onnotice: () => {} });
  }
  return globalThis.__mucraftSql;
}

export function getDb() {
  return drizzle(getSql(), { schema });
}

export function hasDatabase() {
  return !!process.env.DATABASE_URL;
}
