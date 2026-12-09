/**
 * Single source of truth for every value the organizers still have to supply
 * (SPEC §1 placeholders). Components must import from here (or from the
 * server-safe `getEventConfig()` wrapper) and never hard-code these values.
 *
 * Anything that can differ per deployment can be overridden with a
 * NEXT_PUBLIC_* env var so it can be changed without touching code.
 */

const env = (key: string, fallback: string): string => {
  const v = process.env[key];
  return v && v.trim() !== "" ? v.trim() : fallback;
};

export type PageState =
  "not_open" | "open" | "almost_full" | "full" | "closed" | "already_in";

export const siteConfig = {
  /** {{BRAND}} – brand name; "Minecraft" must never appear in the logo/title. */
  brand: "MuCraft",
  instagramHandle: "mucraft.official",
  instagramUrl: "https://instagram.com/mucraft.official",

  /** {{EVENT_NAME}} */
  eventName: env("NEXT_PUBLIC_EVENT_NAME", "MuCraft Spawn Day"),
  /** {{EVENT_DATE}} (IST) */
  eventDate: env("NEXT_PUBLIC_EVENT_DATE", "TBA"),
  /** {{EVENT_VENUE}} */
  eventVenue: env("NEXT_PUBLIC_EVENT_VENUE", "TBA"),
  /** {{COLLEGE_NAME}} */
  collegeName: env("NEXT_PUBLIC_COLLEGE_NAME", "your college"),

  /** {{OPENS_AT}} / {{CLOSES_AT}} – ISO strings with offset, e.g. 2026-12-20T18:00:00+05:30. Empty = no limit. */
  opensAt: env("NEXT_PUBLIC_OPENS_AT", ""),
  closesAt: env("NEXT_PUBLIC_CLOSES_AT", ""),

  /** {{CONTACT}} */
  contact: env("NEXT_PUBLIC_CONTACT", "@mucraft.official on Instagram"),
  /** {{DATA_RETENTION_DAYS}} */
  dataRetentionDays: Number(env("NEXT_PUBLIC_DATA_RETENTION_DAYS", "30")),

  /** {{PRIZE_FORMAT}} / {{PRIZE_PAYOUT}} */
  prizeFormat: env("NEXT_PUBLIC_PRIZE_FORMAT", "Winner takes ₹10,000"),
  prizePayout: env(
    "NEXT_PUBLIC_PRIZE_PAYOUT",
    "UPI or bank transfer within 7 days of the event",
  ),

  /** Capacity is fixed at 50 (SPEC §1). The DB has a matching check constraint. */
  capacity: 50,
  /** `almost_full` kicks in when this many (or fewer) spots remain. */
  almostFullThreshold: 10,

  /** Prize amount in INR. Always render through `formatInr()`. */
  prizeAmountInr: 10000,

  /** Terms version stored with each registration (SPEC §8). */
  termsVersion: "2026-12-v1",

  /** How long the success sequence etc. polls capacity while visible (ms). */
  capacityPollMs: 15_000,

  /** Dev/QA only: force a landing state without touching the DB (SPEC §15). */
  forceState: (process.env.NEXT_PUBLIC_FORCE_STATE || "") as PageState | "",

  siteUrl: env("NEXT_PUBLIC_SITE_URL", "http://localhost:3000"),

  /** Footer disclaimer — SPEC §4.2 requires this verbatim. */
  disclaimer:
    "NOT AN OFFICIAL MINECRAFT EVENT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.",
} as const;

/**
 * Allowed college email domains ({{ALLOWED_EMAIL_DOMAINS}}), server/shared use.
 * Empty list => free-mail blocklist is used instead (see src/lib/schema.ts).
 */
export const allowedEmailDomains: string[] = (
  process.env.ALLOWED_EMAIL_DOMAINS ?? ""
)
  .split(",")
  .map((d) => d.trim().toLowerCase().replace(/^@/, ""))
  .filter(Boolean);

/** ₹10,000 – Indian grouping, no decimals (SPEC §1). */
export function formatInr(amount: number = siteConfig.prizeAmountInr): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export type SiteConfig = typeof siteConfig;
