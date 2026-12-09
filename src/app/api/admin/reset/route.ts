import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/server/admin";
import { json, sameOrigin } from "@/lib/server/request";
import { db } from "@/lib/server/db";
import { wipeAll } from "@/db/registry";

/** Wipes every registration. The client must send the typed confirmation word. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ code: "FORBIDDEN" }, 403);
  if (!(await isAdmin())) return json({ code: "UNAUTHORIZED" }, 401);
  const body = (await req.json().catch(() => null)) as { confirm?: string } | null;
  if (body?.confirm !== "RESET") return json({ code: "CONFIRM_REQUIRED" }, 400);
  const deleted = await wipeAll(await db());
  console.warn(`admin reset: ${deleted} registrations deleted`);
  return json({ ok: true, deleted });
}
