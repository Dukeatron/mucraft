import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/server/admin";
import { json, sameOrigin } from "@/lib/server/request";
import { getSql } from "@/lib/server/db";
import { setCheckIn } from "@/db/registry";

const UUID = /^[0-9a-f-]{36}$/i;

/** Body `{ on: boolean }`: check in, or undo. */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/admin/registrations/[id]/checkin">) {
  if (!sameOrigin(req)) return json({ code: "FORBIDDEN" }, 403);
  if (!(await isAdmin())) return json({ code: "UNAUTHORIZED" }, 401);
  const { id } = await ctx.params;
  if (!UUID.test(id)) return json({ code: "NOT_FOUND" }, 404);
  const { on } = ((await req.json().catch(() => ({}))) ?? {}) as { on?: unknown };
  const r = await setCheckIn(getSql(), id, on !== false);
  return r ? json({ checkedInAt: r.checkedInAt }) : json({ code: "NOT_FOUND" }, 404);
}
