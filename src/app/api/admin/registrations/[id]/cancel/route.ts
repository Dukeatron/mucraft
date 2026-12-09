import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/server/admin";
import { json, sameOrigin } from "@/lib/server/request";
import { getSql } from "@/lib/server/db";
import { cancelRegistration } from "@/db/registry";

const UUID = /^[0-9a-f-]{36}$/i;

export async function POST(req: NextRequest, ctx: RouteContext<"/api/admin/registrations/[id]/cancel">) {
  if (!sameOrigin(req)) return json({ code: "FORBIDDEN" }, 403);
  if (!(await isAdmin())) return json({ code: "UNAUTHORIZED" }, 401);
  const { id } = await ctx.params;
  if (!UUID.test(id)) return json({ code: "NOT_FOUND" }, 404);
  return (await cancelRegistration(getSql(), id)) ? json({ ok: true }) : json({ code: "NOT_FOUND" }, 404);
}
