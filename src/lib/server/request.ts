import "server-only";
import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getSql } from "./db";
import { hitRateLimit } from "@/db/registry";

export function clientIp(req: NextRequest): string {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "0.0.0.0").trim();
}

/** sha256(ip + salt): for abuse review and rate limits only; the raw IP is never stored. */
export function ipHash(req: NextRequest): string {
  return createHash("sha256")
    .update(clientIp(req) + (process.env.IP_HASH_SALT ?? ""))
    .digest("hex")
    .slice(0, 32);
}

/** CSRF: POSTs must come from our own origin (SameSite=Strict covers the admin cookie). */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Each rule: [bucket, limit, windowSeconds]. Returns a 429 response if any is exceeded. */
export async function rateLimit(req: NextRequest, rules: [string, number, number][]): Promise<NextResponse | null> {
  const ip = ipHash(req);
  for (const [bucket, limit, win] of rules) {
    if (!(await hitRateLimit(getSql(), `${bucket}:${ip}`, limit, win))) {
      return NextResponse.json({ code: "RATE_LIMITED" }, { status: 429, headers: { "Retry-After": String(win) } });
    }
  }
  return null;
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}
