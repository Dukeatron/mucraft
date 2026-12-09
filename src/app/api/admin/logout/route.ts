import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session";
import { json, sameOrigin } from "@/lib/server/request";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ code: "FORBIDDEN" }, 403);
  (await cookies()).delete(SESSION_COOKIE);
  return json({ ok: true });
}
