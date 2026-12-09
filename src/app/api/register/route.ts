import type { NextRequest } from "next/server";
import { siteConfig, allowedEmailDomains, displayTicketNumber } from "@/site.config";
import { fieldErrors, normalizeEmail, normalizeName } from "@/lib/schema";
import { registrationSchema } from "@/lib/server/validation";
import { toMobileE164 } from "@/lib/server/phone";
import { verifyTurnstile } from "@/lib/server/turnstile";
import { clientIp, ipHash, json, rateLimit, sameOrigin } from "@/lib/server/request";
import { db, dbErrorCode } from "@/lib/server/db";
import { duplicateField, newToken, registerPlayer } from "@/db/registry";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** POST /api/register (SPEC §6.4, §10.4). */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ code: "FORBIDDEN" }, 403);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ code: "BAD_REQUEST" }, 400);
  }

  try {
    // Honeypot: pretend it worked, write nothing.
    if (body && typeof body === "object" && "website" in body && String((body as { website: unknown }).website ?? "").trim() !== "") {
      await sleep(900 + Math.random() * 600);
      return json({ token: newToken(), ticketNumber: 0 }, 201);
    }

    const limited = await rateLimit(req, [
      ["reg-m", 5, 60],
      ["reg-h", 20, 3600],
    ]);
    if (limited) return limited;

    const parsed = registrationSchema.safeParse(body);
    if (!parsed.success) {
      const terms = parsed.error.issues.some((i) => i.path[0] === "acceptTerms");
      if (terms) return json({ fieldErrors: { acceptTerms: "Tick the box to agree to the Terms & Conditions." } }, 422);
      return json({ code: "BAD_REQUEST" }, 400);
    }
    const v = parsed.data;
    const errs = fieldErrors(v, allowedEmailDomains);
    const phone = toMobileE164(v.countryCode, v.phone);
    if ("error" in phone && !errs.phone) errs.phone = phone.error;
    if (Object.keys(errs).length) return json({ fieldErrors: errs }, 422);

    if (!(await verifyTurnstile(v.turnstileToken, clientIp(req)))) return json({ code: "BOT" }, 400);

    const sql = await db();
    const email = normalizeEmail(v.email);
    const e164 = (phone as { e164: string }).e164;
    const r = await registerPlayer(sql, {
      name: normalizeName(v.name),
      phoneE164: e164,
      email,
      mcUsername: v.mcUsername.trim() || null,
      termsVersion: siteConfig.termsVersion,
      ipHash: ipHash(req),
      userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
    });
    switch (r.status) {
      case "OK":
        return json({ token: r.token, ticketNumber: r.ticketNumber == null ? 0 : displayTicketNumber(r.ticketNumber) }, 201);
      case "DUPLICATE":
        return json({ code: "DUPLICATE", field: await duplicateField(sql, email) }, 409);
      case "FULL":
        return json({ code: "FULL" }, 409);
      default:
        return json({ code: r.status }, 403);
    }
  } catch (e) {
    console.error(`register failed: ${dbErrorCode(e)}`, e instanceof Error ? e.message : "");
    return json({ code: "SERVER_ERROR" }, 500);
  }
}
