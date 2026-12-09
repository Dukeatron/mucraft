import { databaseEnvNames, db, dbErrorCode, hasDatabase } from "@/lib/server/db";
import { json } from "@/lib/server/request";
import { turnstileEnabled } from "@/lib/server/turnstile";

export const dynamic = "force-dynamic";

/**
 * GET /api/health: deployment self-check. Booleans and error codes only, never
 * secrets or personal data. Open it after every deploy.
 */
export async function GET() {
  const env = {
    DATABASE_URL: hasDatabase(),
    ADMIN_PASSWORD: !!process.env.ADMIN_PASSWORD,
    SESSION_SECRET: (process.env.SESSION_SECRET ?? "").length >= 16,
    IP_HASH_SALT: !!process.env.IP_HASH_SALT,
    TURNSTILE: turnstileEnabled() && !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_SITE_URL: !!process.env.NEXT_PUBLIC_SITE_URL,
  };
  let database: string = "not configured";
  if (env.DATABASE_URL) {
    try {
      const sql = await db();
      await sql`select hit_rate_limit('health', 1000000, 60)`;
      const [f] = await sql<{ ok: boolean }[]>`select to_regprocedure('register_player(text,text,text,text,text,text,text,text,text)') is not null as ok`;
      database = f.ok ? "ok" : "error: register_player missing";
    } catch (e) {
      database = `error: ${dbErrorCode(e)}`;
    }
  }
  const registrationWorks = database === "ok" && (env.TURNSTILE || process.env.ALLOW_NO_TURNSTILE === "1" || process.env.NODE_ENV !== "production");
  const deployment = {
    vercelEnv: process.env.VERCEL_ENV ?? null, // "production" | "preview" | "development"
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    databaseEnvNames: databaseEnvNames(),
  };
  return json(
    { ok: registrationWorks && env.SESSION_SECRET && env.ADMIN_PASSWORD, registrationWorks, database, env, deployment },
    registrationWorks ? 200 : 503,
  );
}
