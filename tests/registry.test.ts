import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startPg } from "./pg";
import { cancelRegistration, capacityInfo, findToken, hitRateLimit, registerPlayer, ticketByToken, type NewPlayer } from "../src/db/registry";
import { normalizeEmail } from "../src/lib/schema";

let db: Awaited<ReturnType<typeof startPg>>;
beforeAll(async () => {
  db = await startPg();
});
afterAll(async () => {
  await db?.stop();
});
beforeEach(async () => {
  await db.reset();
});

const player = (i: number, over: Partial<NewPlayer> = {}): NewPlayer => ({
  name: `Player ${i}`,
  phoneE164: `+9198${String(i).padStart(8, "0")}`,
  email: `p${i}@college.edu.in`,
  mcUsername: null,
  termsVersion: "2026-12-v1",
  ipHash: null,
  userAgent: null,
  ...over,
});

describe("register_player (SPEC §10.2 / §15)", () => {
  it("80 concurrent registrations → exactly 60 succeed with numbers 1–60, 20 get FULL", async () => {
    const results = await Promise.all(Array.from({ length: 80 }, (_, i) => registerPlayer(db.sql, player(i))));
    const ok = results.filter((r) => r.status === "OK");
    const full = results.filter((r) => r.status === "FULL");
    expect(ok).toHaveLength(60);
    expect(full).toHaveLength(20);
    expect(ok.map((r) => r.ticketNumber).sort((a, b) => a! - b!)).toEqual(Array.from({ length: 60 }, (_, i) => i + 1));
    expect((await capacityInfo(db.sql)).taken).toBe(60);
  });

  it("same email (any case/whitespace) or same phone → DUPLICATE", async () => {
    expect((await registerPlayer(db.sql, player(1))).status).toBe("OK");
    const sameEmail = player(2, { email: normalizeEmail("  P1@College.EDU.in ") });
    expect((await registerPlayer(db.sql, sameEmail)).status).toBe("DUPLICATE");
    const samePhone = player(3, { phoneE164: player(1).phoneE164 });
    expect((await registerPlayer(db.sql, samePhone)).status).toBe("DUPLICATE");
  });

  it("cancelling #7 hands #7 to the next registration, and frees the email", async () => {
    const regs = [];
    for (let i = 1; i <= 10; i++) regs.push(await registerPlayer(db.sql, player(i)));
    const seven = await ticketByToken(db.sql, regs[6].token!);
    expect(seven?.ticket_number).toBe(7);
    expect(await cancelRegistration(db.sql, seven!.id)).toBe(true);
    expect((await capacityInfo(db.sql)).taken).toBe(9);
    const next = await registerPlayer(db.sql, player(99));
    expect(next.ticketNumber).toBe(7);
    // the cancelled person can register again
    expect((await registerPlayer(db.sql, player(7))).status).toBe("OK");
  });

  it("stores terms version and acceptance time", async () => {
    await registerPlayer(db.sql, player(1));
    const [r] = await db.sql`select terms_version, terms_accepted_at from registrations`;
    expect(r.terms_version).toBe("2026-12-v1");
    expect(r.terms_accepted_at).toBeInstanceOf(Date);
  });

  it("respects the registration window", async () => {
    await db.sql`update event_config set opens_at = now() + interval '1 hour'`;
    expect((await registerPlayer(db.sql, player(1))).status).toBe("NOT_OPEN");
    await db.sql`update event_config set opens_at = null, closes_at = now() - interval '1 minute'`;
    expect((await registerPlayer(db.sql, player(1))).status).toBe("CLOSED");
  });

  it("find-my-ticket needs both email and phone to match an active row", async () => {
    const r = await registerPlayer(db.sql, player(1));
    expect(await findToken(db.sql, player(1).email, player(1).phoneE164)).toBe(r.token);
    expect(await findToken(db.sql, player(1).email, player(2).phoneE164)).toBeNull();
  });

  it("rate limiter allows N per window then blocks", async () => {
    const hits = [];
    for (let i = 0; i < 6; i++) hits.push(await hitRateLimit(db.sql, "t:1", 5, 60));
    expect(hits).toEqual([true, true, true, true, true, false]);
  });
});
