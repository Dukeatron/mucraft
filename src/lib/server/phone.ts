import "server-only";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";

const CC: Record<string, CountryCode | undefined> = { "+91": "IN", "+1": "US", "+44": "GB", "+971": "AE", "+65": "SG" };

/** Authoritative WhatsApp number check: a valid *mobile* number → E.164, or an error message. */
export function toMobileE164(countryCode: string, raw: string): { e164: string } | { error: string } {
  const cleaned = raw.replace(/[\s()-]/g, "");
  const country = CC[countryCode];
  const p = country ? parsePhoneNumberFromString(cleaned, country) : parsePhoneNumberFromString(cleaned);
  if (!p || !p.isValid()) {
    return { error: countryCode === "+91" ? "Enter a 10-digit Indian mobile number." : "Enter a valid mobile number." };
  }
  const t = p.getType();
  if (t && t !== "MOBILE" && t !== "FIXED_LINE_OR_MOBILE") return { error: "That looks like a landline. Use your WhatsApp mobile number." };
  return { e164: p.number };
}
