# MuCraft sign-up

50 spots, a ₹10,000 cash prize, and a saveable pixel ticket. Next.js 16 (App Router) + Postgres.
Product context: `PRODUCT.md` (its "Decisions since SPEC1" override `specs/SPEC1.md`). Visual reference: `demo/index.html`.

| Page | Dimension | Route |
| --- | --- | --- |
| Landing + live spots | Overworld | `/` |
| Details form | Nether | `/join` |
| Ticket (PNG is what gets saved) | End | `/ticket/[token]` |
| Lost ticket | End | `/find` |
| QR check-in target | End | `/v/[token]` |
| Terms & privacy | Overworld | `/terms` |
| Organizer dashboard | — | `/admin` |

## Develop

```sh
pnpm install
cp .env.example .env.local   # set DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET, IP_HASH_SALT
pnpm db:migrate
pnpm dev
```

Turnstile is skipped locally when its keys are empty. Force a landing state with `NEXT_PUBLIC_FORCE_STATE`.

```sh
pnpm test        # unit + DB tests on a throwaway embedded Postgres (incl. 80 concurrent sign-ups → exactly 50)
pnpm typecheck && pnpm lint
```

## Deploy (Vercel)

1. Create a Postgres database (Neon or Supabase free tier). Use the **pooled** connection string.
2. In Vercel → Project → Settings → Environment Variables (Production), set everything in `.env.example`:
   `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `ADMIN_PASSWORD`,
   `SESSION_SECRET` (32+ random chars), `IP_HASH_SALT`, `ALLOWED_EMAIL_DOMAINS`, plus the event details
   (`NEXT_PUBLIC_EVENT_DATE`, `NEXT_PUBLIC_EVENT_VENUE`, `NEXT_PUBLIC_OPENS_AT`, `NEXT_PUBLIC_CLOSES_AT`, …).
3. Push. `prebuild` builds the sprites and runs migrations when `DATABASE_URL` is available at build time; otherwise the
   server applies them on its first request.
4. Open `https://<your-site>/api/health`. It must say `"registrationWorks": true` (it lists which env vars are missing).
5. Smoke test: register with a test college email, save the ticket, scan the QR, check in from `/admin`, then cancel the test registration.

Without Turnstile keys, production registration is refused (set `ALLOW_NO_TURNSTILE=1` only for a private test).

After the event + retention period: export the CSV from `/admin`, then `pnpm purge --yes`.
