import { isAdmin } from "@/lib/server/admin";
import { json } from "@/lib/server/request";
import { getSql } from "@/lib/server/db";
import { listRegistrations } from "@/db/registry";

const cell = (v: unknown) => {
  let s = v instanceof Date ? v.toISOString() : v == null ? "" : String(v);
  // neutralise spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET() {
  if (!(await isAdmin())) return json({ code: "UNAUTHORIZED" }, 401);
  const rows = await listRegistrations(getSql());
  const cols = [
    "ticket_number",
    "code",
    "name",
    "phone_e164",
    "email",
    "mc_username",
    "status",
    "created_at",
    "checked_in_at",
    "cancelled_at",
    "terms_version",
    "terms_accepted_at",
    "ip_hash",
    "shared_ip",
    "token",
  ] as const;
  const lines = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))];
  return new Response("﻿" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="mucraft-registrations-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
