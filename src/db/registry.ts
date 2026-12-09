import type { Sql } from "postgres";
import { customAlphabet, nanoid } from "nanoid";

/** Data access for registrations. Takes a `sql` client so tests can use their own database. */

export type RegisterStatus = "OK" | "FULL" | "DUPLICATE" | "NOT_OPEN" | "CLOSED";

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const code4 = customAlphabet(CROCKFORD, 4);
export const newToken = () => nanoid(22);
export const newCode = () => `MUC-${code4()}`;

export interface NewPlayer {
  name: string;
  phoneE164: string;
  email: string; // already normalised (lowercase, trimmed)
  mcUsername: string | null;
  termsVersion: string;
  ipHash: string | null;
  userAgent: string | null;
}

export async function registerPlayer(sql: Sql, p: NewPlayer): Promise<{ status: RegisterStatus; ticketNumber: number | null; token: string | null }> {
  // A token/code collision is astronomically unlikely, but retry rather than report a false DUPLICATE.
  for (let attempt = 0; attempt < 3; attempt++) {
    const token = newToken();
    const code = newCode();
    const [row] = await sql<{ r_status: RegisterStatus; r_ticket_number: number | null; r_token: string | null }[]>`
      select * from register_player(${p.name}, ${p.phoneE164}, ${p.email}, ${p.mcUsername},
        ${p.termsVersion}, ${p.ipHash}, ${p.userAgent}, ${token}, ${code})`;
    if (row.r_status === "DUPLICATE") {
      const [{ clash }] = await sql<{ clash: boolean }[]>`
        select exists (select 1 from registrations where status = 'active' and (email = ${p.email} or phone_e164 = ${p.phoneE164})) as clash`;
      if (!clash) continue;
    }
    return { status: row.r_status, ticketNumber: row.r_ticket_number, token: row.r_token };
  }
  throw new Error("Could not allocate a unique ticket token");
}

/** Which field caused a DUPLICATE (for the "already registered" message). */
export async function duplicateField(sql: Sql, email: string): Promise<"email" | "phone"> {
  const [r] = await sql<{ e: boolean }[]>`select exists (select 1 from registrations where status = 'active' and email = ${email}) as e`;
  return r.e ? "email" : "phone";
}

export async function capacityInfo(sql: Sql) {
  const [r] = await sql<{ capacity: number; taken: number; opens_at: Date | null; closes_at: Date | null }[]>`
    select c.capacity, c.opens_at, c.closes_at,
      (select count(*)::int from registrations where status = 'active') as taken
    from event_config c where c.id = 1`;
  return { capacity: r.capacity, taken: r.taken, opensAt: r.opens_at, closesAt: r.closes_at };
}

export interface TicketRow {
  id: string;
  ticket_number: number;
  token: string;
  code: string;
  name: string;
  mc_username: string | null;
  status: "active" | "cancelled";
  checked_in_at: Date | null;
  created_at: Date;
}

/** Public ticket fields only: never phone or email. */
export async function ticketByToken(sql: Sql, token: string): Promise<TicketRow | null> {
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) return null;
  const [r] = await sql<TicketRow[]>`
    select id, ticket_number, token, code, name, mc_username, status, checked_in_at, created_at
    from registrations where token = ${token}`;
  return r ?? null;
}

export async function findToken(sql: Sql, email: string, phoneE164: string): Promise<string | null> {
  const [r] = await sql<{ token: string }[]>`
    select token from registrations where status = 'active' and email = ${email} and phone_e164 = ${phoneE164}`;
  return r?.token ?? null;
}

export interface AdminRow extends TicketRow {
  phone_e164: string;
  email: string;
  ip_hash: string | null;
  cancelled_at: Date | null;
  terms_version: string;
  terms_accepted_at: Date;
  shared_ip: number;
}

export async function listRegistrations(sql: Sql): Promise<AdminRow[]> {
  return sql<AdminRow[]>`
    select r.*, case when r.ip_hash is null then 0 else
      (select count(*)::int from registrations o where o.ip_hash = r.ip_hash and o.id <> r.id) end as shared_ip
    from registrations r order by r.status asc, r.ticket_number asc, r.created_at desc`;
}

export async function cancelRegistration(sql: Sql, id: string) {
  const r = await sql`update registrations set status = 'cancelled', cancelled_at = now() where id = ${id} and status = 'active' returning id`;
  return r.length > 0;
}

/** Set (`on`) or clear check-in. Returns the new checked_in_at. */
export async function setCheckIn(sql: Sql, id: string, on: boolean) {
  const [r] = await sql<{ checked_in_at: Date | null }[]>`
    update registrations set checked_in_at = ${on ? sql`coalesce(checked_in_at, now())` : null}
    where id = ${id} and status = 'active' returning checked_in_at`;
  return r ? { checkedInAt: r.checked_in_at } : null;
}

export async function hitRateLimit(sql: Sql, key: string, limit: number, windowSecs: number) {
  const [r] = await sql<{ ok: boolean }[]>`select hit_rate_limit(${key}, ${limit}, ${windowSecs}) as ok`;
  return r.ok;
}

/** Admin "reset": deletes every registration and rate-limit row. Schema and event window stay. */
export async function wipeAll(sql: Sql) {
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from registrations`;
  await sql`truncate registrations, rate_limits`;
  return n;
}
