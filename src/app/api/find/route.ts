import type { NextRequest } from "next/server";
import { normalizeEmail } from "@/lib/schema";
import { findSchema } from "@/lib/server/validation";
import { toMobileE164 } from "@/lib/server/phone";
import { json, rateLimit, sameOrigin } from "@/lib/server/request";
import { getSql } from "@/lib/server/db";
import { findToken } from "@/db/registry";

/** POST /api/find (SPEC §6.5). Same response for "not found" and "mismatch". */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ code: "FORBIDDEN" }, 403);
  try {
    const limited = await rateLimit(req, [["find", 5, 60]]);
    if (limited) return limited;
    const parsed = findSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ code: "NOT_FOUND" }, 404);
    const phone = toMobileE164(parsed.data.countryCode, parsed.data.phone);
    const token = "e164" in phone ? await findToken(getSql(), normalizeEmail(parsed.data.email), phone.e164) : null;
    return token ? json({ token }) : json({ code: "NOT_FOUND" }, 404);
  } catch {
    return json({ code: "SERVER_ERROR" }, 500);
  }
}
