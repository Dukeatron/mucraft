import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createSession, passwordMatches, SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/session";
import { json, rateLimit, sameOrigin } from "@/lib/server/request";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ code: "FORBIDDEN" }, 403);
  const limited = await rateLimit(req, [["login", 5, 300]]);
  if (limited) return limited;
  const { password } = ((await req.json().catch(() => ({}))) ?? {}) as { password?: unknown };
  if (typeof password !== "string" || !(await passwordMatches(password))) return json({ code: "WRONG_PASSWORD" }, 401);
  (await cookies()).set(SESSION_COOKIE, await createSession(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return json({ ok: true });
}
