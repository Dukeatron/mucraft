import "server-only";
import { publicTaken, siteConfig, type PageState } from "@/site.config";
import { capacityInfo } from "@/db/registry";
import { db, dbErrorCode, hasDatabase } from "./db";

export type ServerState = Exclude<PageState, "already_in">;

export interface CapacitySnapshot {
  capacity: number;
  taken: number;
  state: ServerState;
  opensAt: string | null;
}

/** SPEC §6.2: page state is decided by the server (and re-checked on submit). */
export function deriveState(taken: number, capacity: number, opensAt: Date | null, closesAt: Date | null, now = new Date()): ServerState {
  if (opensAt && now < opensAt) return "not_open";
  if (closesAt && now > closesAt) return "closed";
  if (taken >= capacity) return "full";
  if (capacity - taken <= siteConfig.almostFullThreshold) return "almost_full";
  return "open";
}

const toDate = (s: string) => (s ? new Date(s) : null);

export async function getCapacity(): Promise<CapacitySnapshot> {
  let capacity: number = siteConfig.capacity;
  let taken = 0;
  let opensAt = toDate(siteConfig.opensAt);
  let closesAt = toDate(siteConfig.closesAt);
  if (hasDatabase()) {
    try {
      const c = await capacityInfo(await db());
      // the DB holds all 60 seats; the public sees 50 (the first 10 are a hidden buffer)
      capacity = Math.max(0, c.capacity - siteConfig.bufferSpots);
      taken = publicTaken(c.taken);
      opensAt = c.opensAt ?? opensAt;
      closesAt = c.closesAt ?? closesAt;
    } catch (e) {
      // keep the landing page up; /api/health and the logs say what's wrong
      console.error(`capacity read failed: ${dbErrorCode(e)}`);
    }
  } else if (process.env.NODE_ENV === "production") {
    console.error("DATABASE_URL is not set: registrations cannot work. See /api/health.");
  }
  let state = deriveState(taken, capacity, opensAt, closesAt);
  const forced = siteConfig.forceState;
  if (forced && forced !== "already_in") {
    // QA only (SPEC §15): make the forced state look right without touching the DB.
    state = forced;
    if (forced === "full") taken = capacity;
    if (forced === "almost_full") taken = Math.max(taken, capacity - 4);
    if (forced === "not_open" && !opensAt) opensAt = new Date(Date.now() + 53 * 3600_000);
  }
  return { capacity, taken, state, opensAt: opensAt ? opensAt.toISOString() : null };
}
