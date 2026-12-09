/**
 * `pnpm db:migrate`. Also runs in `prebuild`, so a Vercel deploy migrates the
 * database before the new code goes live. Without DATABASE_URL it is a no-op,
 * so local builds and CI without a database still pass.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });
import postgres from "postgres";
import { migrate } from "../src/db/migrate";

async function main() {
  const url =
    process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? Object.entries(process.env).find(([k, v]) => /_(DATABASE_URL|POSTGRES_URL)$/.test(k) && v)?.[1];
  if (!url) {
    console.log("db:migrate: DATABASE_URL not set, skipping");
    return;
  }
  const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
  try {
    const applied = await migrate(sql, {
      opensAt: process.env.NEXT_PUBLIC_OPENS_AT,
      closesAt: process.env.NEXT_PUBLIC_CLOSES_AT,
    });
    console.log(`db:migrate: ${applied.length ? applied.join(", ") : "up to date"}; event window synced`);
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
