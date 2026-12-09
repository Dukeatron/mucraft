/**
 * Ordered schema migrations. Embedded as strings (not read from disk) so the
 * server can apply them at runtime on Vercel, where only traced files exist.
 * Append new entries; never edit an applied one.
 */
export const MIGRATIONS: { name: string; sql: string }[] = [
  {
    name: "0001_init.sql",
    sql: `
-- MuCraft schema (SPEC §10.2–10.3, Java-only per PRODUCT.md "Decisions since SPEC1").

create table if not exists event_config (
  id int primary key check (id = 1),
  capacity int not null default 50 check (capacity between 1 and 50),
  opens_at timestamptz null,
  closes_at timestamptz null
);
insert into event_config (id) values (1) on conflict (id) do nothing;

create table if not exists registrations (
  id uuid primary key default gen_random_uuid(),
  ticket_number int not null check (ticket_number between 1 and 50),
  token text not null,
  code text not null,
  name text not null,
  phone_e164 text not null,
  email text not null,
  mc_username text null,
  terms_version text not null,
  terms_accepted_at timestamptz not null,
  status text not null default 'active' check (status in ('active', 'cancelled')),
  checked_in_at timestamptz null,
  ip_hash text null,
  user_agent text null,
  created_at timestamptz not null default now(),
  cancelled_at timestamptz null
);

create unique index if not exists registrations_token_key on registrations (token);
create unique index if not exists registrations_code_key on registrations (code);
-- Second line of defence behind the advisory lock: active rows only, so cancelled
-- rows free their email, phone and ticket number.
create unique index if not exists registrations_email_active on registrations (email) where status = 'active';
create unique index if not exists registrations_phone_active on registrations (phone_e164) where status = 'active';
create unique index if not exists registrations_number_active on registrations (ticket_number) where status = 'active';
create index if not exists registrations_ip_hash on registrations (ip_hash);

create table if not exists rate_limits (
  key text primary key,
  count int not null,
  window_start timestamptz not null
);

-- One statement per registration, so it is race-proof even over HTTP-only drivers.
-- Output columns are prefixed (r_) so they never shadow table columns inside plpgsql.
create or replace function register_player(
  p_name text, p_phone text, p_email text, p_mc_username text,
  p_terms_version text, p_ip_hash text, p_user_agent text,
  p_token text, p_code text
) returns table (r_status text, r_ticket_number int, r_token text)
language plpgsql as $$
declare
  v_capacity int;
  v_opens timestamptz;
  v_closes timestamptz;
  v_num int;
begin
  -- serialise every registration
  perform pg_advisory_xact_lock(424242);

  select c.capacity, c.opens_at, c.closes_at into v_capacity, v_opens, v_closes
  from event_config c where c.id = 1;

  if v_opens is not null and now() < v_opens then
    return query select 'NOT_OPEN'::text, null::int, null::text; return;
  end if;
  if v_closes is not null and now() > v_closes then
    return query select 'CLOSED'::text, null::int, null::text; return;
  end if;

  if exists (select 1 from registrations r where r.status = 'active'
             and (r.email = p_email or r.phone_e164 = p_phone)) then
    return query select 'DUPLICATE'::text, null::int, null::text; return;
  end if;

  -- smallest free ticket number among active rows (cancelled numbers are reused)
  select min(n) into v_num
  from generate_series(1, v_capacity) as n
  where n not in (select r.ticket_number from registrations r where r.status = 'active');

  if v_num is null then
    return query select 'FULL'::text, null::int, null::text; return;
  end if;

  begin
    insert into registrations (ticket_number, token, code, name, phone_e164, email,
      mc_username, terms_version, terms_accepted_at, ip_hash, user_agent)
    values (v_num, p_token, p_code, p_name, p_phone, p_email,
      p_mc_username, p_terms_version, now(), p_ip_hash, p_user_agent);
  exception when unique_violation then
    return query select 'DUPLICATE'::text, null::int, null::text; return;
  end;

  return query select 'OK'::text, v_num, p_token;
end $$;

-- Fixed-window limiter. Returns true while the caller is within the limit.
create or replace function hit_rate_limit(p_key text, p_limit int, p_window_secs int)
returns boolean language sql as $$
  insert into rate_limits as r (key, count, window_start) values (p_key, 1, now())
  on conflict (key) do update set
    count = case when r.window_start < now() - make_interval(secs => p_window_secs) then 1 else r.count + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_secs) then now() else r.window_start end
  returning count <= p_limit
$$;
`,
  },
  {
    name: "0002_capacity_60.sql",
    sql: `
-- 60 seats in total: a hidden 10-seat buffer (tickets 1–10) + 50 public spots (11–60).
alter table event_config drop constraint if exists event_config_capacity_check;
alter table event_config add constraint event_config_capacity_check check (capacity between 1 and 60);
alter table event_config alter column capacity set default 60;
update event_config set capacity = 60 where id = 1;
alter table registrations drop constraint if exists registrations_ticket_number_check;
alter table registrations add constraint registrations_ticket_number_check check (ticket_number between 1 and 60);
`,
  },
];
