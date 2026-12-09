/**
 * Single source of truth for every value the organizers still have to supply
 * (SPEC §1 placeholders). Components must import from here (or from the
 * server-safe `getEventConfig()` wrapper) and never hard-code these values.
 *
 * Anything that can differ per deployment can be overridden with a
 * NEXT_PUBLIC_* env var so it can be changed without touching code.
 */

// Literal process.env.NEXT_PUBLIC_* reads only: Next inlines those into the client
// bundle, while dynamic process.env[key] lookups are undefined in the browser.
const env = (v: string | undefined, fallback: string): string => (v && v.trim() !== "" ? v.trim() : fallback);

export type PageState = "not_open" | "open" | "almost_full" | "full" | "closed" | "already_in";

export const siteConfig = {
  /** {{BRAND}} – brand name; "Minecraft" must never appear in the logo/title. */
  brand: "MuCraft",
  instagramHandle: "mucraft.official",
  instagramUrl: "https://instagram.com/mucraft.official",

  /** {{EVENT_NAME}} */
  eventName: env(process.env.NEXT_PUBLIC_EVENT_NAME, "MuCraft Spawn Day"),
  /** {{EVENT_DATE}} (IST) */
  eventDate: env(process.env.NEXT_PUBLIC_EVENT_DATE, "Sun 13 Dec 2026, 10 AM"),
  /** {{EVENT_VENUE}} */
  eventVenue: env(process.env.NEXT_PUBLIC_EVENT_VENUE, "Speakeasy, CDS Corporate Tower"),
  /** {{COLLEGE_NAME}} */
  collegeName: env(process.env.NEXT_PUBLIC_COLLEGE_NAME, "your college"),

  /** {{OPENS_AT}} / {{CLOSES_AT}} – ISO strings with offset, e.g. 2026-12-20T18:00:00+05:30. Empty = no limit. */
  opensAt: env(process.env.NEXT_PUBLIC_OPENS_AT, ""),
  closesAt: env(process.env.NEXT_PUBLIC_CLOSES_AT, ""),

  /** {{CONTACT}} */
  contact: env(process.env.NEXT_PUBLIC_CONTACT, "@mucraft.official on Instagram"),
  /** {{DATA_RETENTION_DAYS}} */
  dataRetentionDays: Number(env(process.env.NEXT_PUBLIC_DATA_RETENTION_DAYS, "30")),

  /** {{PRIZE_FORMAT}} / {{PRIZE_PAYOUT}} */
  prizeFormat: env(process.env.NEXT_PUBLIC_PRIZE_FORMAT, "Winner takes ₹10,000"),
  prizePayout: env(process.env.NEXT_PUBLIC_PRIZE_PAYOUT, "MU Reimbursement"),

  /**
   * Public capacity: the number the counter, copy and tickets show ("50 spots").
   * The real total is `bufferSpots + capacity` (60). The first `bufferSpots`
   * sign-ups are a hidden buffer: they keep tickets #1–#10 but don't move the
   * public counter, and numbering restarts at #1 for the next 50.
   */
  capacity: 50,
  bufferSpots: 10,
  /** `almost_full` kicks in when this many (or fewer) spots remain. */
  almostFullThreshold: 10,

  /** Prize amount in INR. Always render through `formatInr()`. */
  prizeAmountInr: 10000,

  /** Terms version stored with each registration (SPEC §8). */
  termsVersion: "2026-12-v2",

  /** How long the success sequence etc. polls capacity while visible (ms). */
  capacityPollMs: 15_000,

  /** Dev/QA only: force a landing state without touching the DB (SPEC §15). */
  forceState: (process.env.NEXT_PUBLIC_FORCE_STATE || "") as PageState | "",

  siteUrl: env(
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
  ),

  /** Footer disclaimer — SPEC §4.2 requires this verbatim. */
  disclaimer: "NOT AN OFFICIAL MINECRAFT EVENT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.",
} as const;

/**
 * Allowed college email domains ({{ALLOWED_EMAIL_DOMAINS}}), server/shared use.
 * Empty list => free-mail blocklist is used instead (see src/lib/schema.ts).
 */
export const allowedEmailDomains: string[] = (process.env.ALLOWED_EMAIL_DOMAINS ?? "")
  .split(",")
  .map((d) => d.trim().toLowerCase().replace(/^@/, ""))
  .filter(Boolean);

/** Total seats in the DB (buffer + public). The DB has a matching check constraint. */
export const totalCapacity = siteConfig.bufferSpots + siteConfig.capacity;

/** True for the hidden first-N buffer tickets (by internal serial number). */
export const isBufferTicket = (serial: number) => serial <= siteConfig.bufferSpots;

/** The number printed on a ticket: buffer tickets keep 1–10, the rest restart at 1. */
export function displayTicketNumber(serial: number): number {
  return isBufferTicket(serial) ? serial : serial - siteConfig.bufferSpots;
}

/** Public counter: buffer sign-ups don't count. */
export function publicTaken(totalTaken: number): number {
  return Math.min(siteConfig.capacity, Math.max(0, totalTaken - siteConfig.bufferSpots));
}

/** ₹10,000 – Indian grouping, no decimals (SPEC §1). */
export function formatInr(amount: number = siteConfig.prizeAmountInr): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export type SiteConfig = typeof siteConfig;
