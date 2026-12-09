/**
 * Shared registration rules (SPEC §6.3), used by the form and the API.
 * Client-safe (no zod, keeps the bundle small): phone checks here are a quick pre-check; the server re-validates
 * with libphonenumber-js (src/lib/server/phone.ts), which is the source of truth.
 */

export const FREE_MAIL = [
  "gmail",
  "googlemail",
  "yahoo",
  "outlook",
  "hotmail",
  "live",
  "icloud",
  "me",
  "proton",
  "protonmail",
  "rediffmail",
  "aol",
  "zoho",
  "yandex",
  "gmx",
];

export const COUNTRY_CODES = ["+91", "+1", "+44", "+971", "+65", "Other"] as const;

export function normalizeName(v: string) {
  return v.trim().replace(/\s+/g, " ");
}
export function normalizeEmail(v: string) {
  return v.trim().toLowerCase();
}

export function nameError(raw: string): string | undefined {
  const v = normalizeName(raw);
  if (v.length < 2) return "Enter your name (at least 2 letters).";
  if (v.length > 60) return "That name is too long (60 characters max).";
  if (!/^\p{L}[\p{L}\p{M} .'-]*$/u.test(v)) return "Use letters, spaces and . ' - only.";
}

export function emailError(raw: string, allowed: string[] = []): string | undefined {
  const v = normalizeEmail(raw);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.length > 254) return "Enter a valid email address.";
  const domain = v.split("@")[1];
  if (allowed.length) {
    if (!allowed.some((d) => domain === d || domain.endsWith("." + d))) return "Use your official college email.";
  } else {
    const first = domain.split(".")[0];
    if (FREE_MAIL.includes(first)) return "Use your official college email.";
  }
}

/** Quick client-side phone check; `cc` is "+91" etc. or "Other" (number then includes its +code). */
export function phoneError(cc: string, raw: string): string | undefined {
  const d = raw.replace(/[\s()-]/g, "");
  if (!d) return "Enter your WhatsApp number.";
  if (cc === "+91") {
    if (!/^(\+?91|0)?[6-9]\d{9}$/.test(d)) return "Enter a 10-digit Indian mobile number.";
  } else if (cc === "Other") {
    if (!/^\+\d{7,15}$/.test(d)) return "Include your country code, e.g. +61 412 345 678.";
  } else if (!/^\d{6,14}$/.test(d)) return "Enter a valid mobile number.";
}

/** The event is Java-only (PRODUCT.md, Decisions since SPEC1). */
export function mcError(raw: string): string | undefined {
  const v = raw.trim();
  if (!v) return;
  if (!/^[A-Za-z0-9_]{3,16}$/.test(v)) return "Java usernames are 3–16 letters, numbers or underscores.";
}

export type FieldErrors = Partial<Record<"name" | "phone" | "email" | "mcUsername" | "acceptTerms", string>>;

/** Field-level checks shared by client and server (phone gets a stricter server pass). */
export function fieldErrors(
  v: { name: string; countryCode: string; phone: string; email: string; mcUsername?: string; acceptTerms?: boolean },
  allowedDomains: string[] = [],
): FieldErrors {
  const e: FieldErrors = {};
  const n = nameError(v.name);
  if (n) e.name = n;
  const p = phoneError(v.countryCode, v.phone);
  if (p) e.phone = p;
  const m = emailError(v.email, allowedDomains);
  if (m) e.email = m;
  const mc = mcError(v.mcUsername ?? "");
  if (mc) e.mcUsername = mc;
  if (v.acceptTerms !== true) e.acceptTerms = "Tick the box to agree to the Terms & Conditions.";
  return e;
}
