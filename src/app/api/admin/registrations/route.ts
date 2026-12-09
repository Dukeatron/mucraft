import { isAdmin } from "@/lib/server/admin";
import { json } from "@/lib/server/request";
import { getSql } from "@/lib/server/db";
import { listRegistrations } from "@/db/registry";

export async function GET() {
  if (!(await isAdmin())) return json({ code: "UNAUTHORIZED" }, 401);
  return json({ rows: await listRegistrations(getSql()) });
}
