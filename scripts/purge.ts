/**
 * `pnpm purge --yes`: delete all personal data after the retention period
 * (SPEC §10.6). Run manually once {{DATA_RETENTION_DAYS}} have passed after the
 * event. Export the CSV first if the organizers need a record of the winner.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });
import postgres from "postgres";

async function main() {
  if (!process.argv.includes("--yes")) {
    console.log("This permanently deletes every registration and rate-limit row. Re-run with --yes to proceed.");
    process.exit(1);
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = postgres(url, { max: 1, prepare: false });
  const [{ n }] = await sql<{ n: number }[]>`with d as (delete from registrations returning 1) select count(*)::int as n from d`;
  await sql`delete from rate_limits`;
  console.log(`purge: deleted ${n} registrations and all rate-limit rows`);
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
