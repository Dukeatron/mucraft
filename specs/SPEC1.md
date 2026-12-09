# MuCraft Sign-Up — Build Spec

> **For the build agent (Claude Code or similar):** read this whole file before writing code. Build in the phase order in §14. Every `{{PLACEHOLDER}}` is a value the organizers still have to supply. Put each one in `site.config.ts` (or an env var) so it can be changed without touching components. Never hard-code a placeholder into a component.

---

## 0. One-paragraph summary

This is a mobile-first, Minecraft-flavoured sign-up site for **MuCraft** (Instagram: `@mucraft.official`). People will mostly arrive from the Instagram bio link, so most visits open inside **Instagram's in-app browser on a phone**. The site takes **exactly 50** sign-ups. Each person gives their name, WhatsApp number, official college email, an optional Minecraft username, and accepts the terms and conditions. After a successful sign-up they get a **cute pixel-art ticket** that they can **save to their phone's photos** as proof. The event has a **₹10,000 cash prize**, which is the main hook. It must be impossible to miss on the landing page, on the ticket, and on the link preview when the URL is shared. When the 50th spot is taken, the site switches to a "Server full" state. Organizers get a small admin page to see, export, cancel and check in registrations.

---

## 1. Inputs still needed (placeholders)

| Key                              | What                                                                                              | Default until supplied                            |
| -------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `{{EVENT_NAME}}`                 | Name of the event or session                                                                      | `MuCraft Spawn Day`                               |
| `{{EVENT_DATE}}`                 | Date and time (IST)                                                                               | `TBA`                                             |
| `{{EVENT_VENUE}}`                | Venue or server address                                                                           | `TBA`                                             |
| `{{COLLEGE_NAME}}`               | College name                                                                                      | `your college`                                    |
| `{{ALLOWED_EMAIL_DOMAINS}}`      | Allowed college email domains, comma-separated, e.g. `college.edu.in,student.college.edu.in`      | empty → use the free-mail blocklist in §6.3       |
| `{{OPENS_AT}}` / `{{CLOSES_AT}}` | Registration window (IST)                                                                         | open now, no close date                           |
| `{{TERMS_TEXT}}`                 | Final T&C wording                                                                                 | the draft in §8                                   |
| `{{BRAND}}`                      | MuCraft logo, colours and fonts, if any exist                                                     | the original direction in §4                      |
| `{{CONTACT}}`                    | Organizer contact (Instagram DM or email)                                                         | `@mucraft.official` on Instagram                  |
| `{{DATA_RETENTION_DAYS}}`        | Days after the event before personal data is deleted                                              | `30`                                              |
| `{{PRIZE_FORMAT}}`               | How the prize is won: one winner, a team, or split between places (e.g. ₹6,000 / ₹3,000 / ₹1,000) | `Winner takes ₹10,000`                            |
| `{{PRIZE_PAYOUT}}`               | How and when it's paid                                                                            | `UPI or bank transfer within 7 days of the event` |

Capacity is **50**. Keep it in config (`CAPACITY=50`) but treat it as fixed.

The prize amount is **₹10,000**. Keep it in config as `PRIZE_AMOUNT_INR=10000` and always display it in Indian format through `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` → `₹10,000`.

---

## 2. Skills to use

The project **must** use these four Claude Code skills. Install any that are missing before Phase 1.

### 2.1 `impeccable` — design direction and quality gate

- Install: `npx skills add pbakaus/impeccable --skill impeccable -a claude-code`
- **At the start:** run the skill's one-time project-context or setup step. When it asks about audience, tone and aesthetic, answer from §3 and §4 of this spec. Don't invent new answers.
- **While building:** let it shape type, colour, spacing and composition. The theme is "Minecraft-flavoured". It must still look **designed**: no beige-card SaaS template with a pixel font slapped on top.
- **At the end (Phase 7):** run its audit, critique and polish passes on every screen at 375×812. Fix everything it flags as high or medium.

### 2.2 `shadcn` — component foundation

- Install: `pnpm dlx skills add shadcn/ui`
- Run `shadcn init` (Tailwind v4, CSS variables). Add only what's needed: `button`, `input`, `label`, `checkbox`, `form` (react-hook-form + zod), `drawer` (Vaul, for the T&C sheet on mobile), `dialog`, `sonner`, `select`, `table` (admin), `skeleton`.
- **Restyle all of them** to the pixel UI kit in §5.2: hard edges, stepped borders, pixel shadows, no default radius. Nobody should be able to tell the site uses shadcn by looking at it. Keep shadcn's accessibility behaviour (focus management, ARIA) intact.

### 2.3 `motion` — animation

- Use the installed `motion` skill. It targets the **Motion** library (formerly Framer Motion), imported from `motion/react`.
- Use `LazyMotion` + `domAnimation` and `m.*` components to keep the bundle small.
- Animate only `transform` and `opacity`. All choreography is in §9. Respect `prefers-reduced-motion` everywhere through `useReducedMotion` and a `MotionConfig reducedMotion="user"` wrapper.

### 2.4 `unsplash` — real photos, pixelated

- Use the installed `unsplash` skill (needs `UNSPLASH_ACCESS_KEY` at **build/design time only**, never shipped to the client).
- Purpose: source 3–5 real landscape and sky photos that a build script turns into **pixelated, palette-limited backgrounds** (§5.4). This gives the hero real-world depth without copying any game textures.
- Record each photo's ID, photographer name and profile URL in `art/bg/credits.json` and show the credits in the footer ("Photos: Name on Unsplash"). The Unsplash License allows modification. If any image is ever fetched from the API at runtime instead, follow the Unsplash API guidelines (hotlink + trigger the download endpoint).

---

## 3. Audience and context

- College students, roughly 17–24, mostly in India. Phone numbers default to **+91**, and times display in **IST**.
- **More than 90% are on phones**, arriving from an Instagram story or bio link, and many will stay inside **Instagram's in-app browser** (iOS WKWebView or Android WebView). Design and QA for that environment first (§12).
- They should finish in **under 60 seconds** with one thumb.
- Emotional goal: _"I got in, and I'm playing for ₹10,000!"_ The moment the ticket appears should feel like unlocking something. People should want to screenshot it and post it to their story tagging `@mucraft.official`.

---

## 4. Design direction

### 4.1 Concept: "Join the server"

The site plays like joining a friendly multiplayer server. Copy and UI use light game metaphors: _spawn in, slots, server full, respawn_. Error messages still say clearly what went wrong.

### 4.2 Legal guard-rails (non-negotiable)

- **All art must be original.** Don't use Mojang or Minecraft textures, the Minecraft logo, the official Minecraft font, mob or character likenesses (Steve, Alex, Creeper and so on), or screenshots of game UI. The look should _evoke_ blocky voxel and pixel-art games without copying any of them.
- Footer must include, verbatim: **"NOT AN OFFICIAL MINECRAFT EVENT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT."**
- Don't use "Minecraft" in the page title or logo. "MuCraft" is the brand.

### 4.3 Look

- **Pixel-art illustration + crisp modern layout.** Pixel art carries the personality. Layout, spacing and body text stay clean and readable.
- **Palette (starting point; refine with impeccable or replace with `{{BRAND}}`):**
  - Sky: `#7EC8F2` → `#BFE6FF` (dawn gradient, stepped into 4 bands, not smooth)
  - Grass: `#5DBB3F`, shadow `#3E8E2A`
  - Dirt: `#8B5A2B`, shadow `#5E3B1A`
  - Stone: `#8A8F98`, deep `#4A4E57`
  - Ink (text): `#1B1A24`
  - Paper (ticket): `#FFF6E0`
  - **Mu accent (brand colour, used for the custom ore, CTA and ticket stamp):** `#FF5FA2` (playful pink). Swap for the brand colour if one exists.
  - Body text and controls must meet **WCAG AA** contrast against their backgrounds.
- **Type:**
  - Display (headings, numbers, ticket): an OFL pixel font such as **Pixelify Sans** or **Silkscreen**. Use it for display only.
  - Body and inputs: a highly legible sans-serif such as **Atkinson Hyperlegible** or another impeccable recommendation. **Inputs at least 16px** (stops iOS zoom-on-focus).
  - Self-host the fonts (`next/font/local`), subset them to Latin, and preload the display font.
- **Pixel rules:** every sprite renders with `image-rendering: pixelated` (and `crisp-edges`). Sprites scale only by **whole-number multiples** (×2, ×3, ×4…). No fractional scaling or blur. Borders are 2px or 4px steps. Shadows are hard offsets, never blurred.

---

## 5. Custom assets

The build agent makes every asset itself in code. **No AI-generated raster art, no copied textures.**

### 5.1 Sprite pipeline (build this first)

- Each sprite is defined as a **text grid + palette** in `art/sprites/<name>.ts`:
  ```ts
  export default {
    palette: { ".": null, g: "#5DBB3F", G: "#3E8E2A", d: "#8B5A2B" },
    frames: [
      [
        "gggggggggggggggg",
        "gGggGgggggGggGgg",
        // … 16 rows
      ],
    ],
    fps: 0,
  };
  ```
- `scripts/build-sprites.ts` (run via `pnpm sprites`, and also in `prebuild`) outputs:
  - `public/sprites/<name>.svg` (one `<rect>` per run of same-coloured pixels, `shape-rendering="crispEdges"`)
  - `public/sprites/<name>@4x.png` and `@8x.png` via `sharp` with `kernel: 'nearest'` (used by the ticket renderer and OG image)
  - a typed manifest `src/generated/sprites.ts`
- `<Sprite name scale frame />` React component: inline SVG, integer scale, optional frame animation (step timing, not tweened).

### 5.2 Asset list

| #   | Asset                   | Size                               | Notes                                                                                                                                                                                                                                                                                                       |
| --- | ----------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **MuCraft wordmark**    | built from a 5×7 pixel glyph set   | Chunky pixel letters with a 1px darker extrusion "block side". Use the real logo instead if `{{BRAND}}` provides one.                                                                                                                                                                                       |
| 2   | **Block textures**      | 16×16 each                         | grass-top, grass-side, dirt, stone, planks, and **mu-ore** (stone with pink ore flecks, the brand block). Original noise patterns.                                                                                                                                                                          |
| 3   | **Hero island**         | isometric SVG composed from #2     | A small floating island about 5×5 blocks with a tiny tree and the mu-ore block glowing. Built from three-face isometric cubes (top, left, right, with face shading 100%, 80%, 65%).                                                                                                                         |
| 4   | **Mascot "Mu"**         | 16×16, 4 states                    | An original small cube critter in the Mu accent colour with simple dot eyes. States: idle (2 frames), hop, cheer, sleepy (for "server full"). **It must not resemble any Minecraft mob.**                                                                                                                   |
| 5   | **Pixel button**        | 9-slice                            | States: default, pressed (shifts down 2px, bottom shadow collapses), disabled, loading.                                                                                                                                                                                                                     |
| 6   | **Input "slot"**        | 9-slice                            | Inset bevel like an inventory slot. Focus state is a bright 2px Mu-accent outline. Error state is red notch corners.                                                                                                                                                                                        |
| 7   | **Checkbox**            | 12×12                              | Empty, and checked with a pixel tick. Hit area at least 44×44.                                                                                                                                                                                                                                              |
| 8   | **Spots bar**           | segmented                          | A 50-segment "XP-style" bar showing spots **taken**, with label `37 / 50 spots claimed`.                                                                                                                                                                                                                    |
| 9   | **Particles**           | 4×4–6×6                            | Sparkle (4 frames), pixel confetti in 5 colours, small cloud sprites.                                                                                                                                                                                                                                       |
| 10  | **Crafting grid**       | 3×3 slots                          | Used in the success animation (§9.4). A generic 3×3 grid of slots, not a copy of any game's UI.                                                                                                                                                                                                             |
| 11  | **Ticket frame**        | see §7                             | Perforated edge, punched notches, stamp.                                                                                                                                                                                                                                                                    |
| 12  | **Icons**               | 8×8 / 12×12                        | WhatsApp-ish speech bubble (generic, **not** the WhatsApp logo), mail envelope, controller, heart, lock, info, close, download.                                                                                                                                                                             |
| 13  | **Favicon / app icons** | 32, 180, 192, 512                  | Mu mascot head or mu-ore block.                                                                                                                                                                                                                                                                             |
| 14  | **OG image**            | 1200×630                           | Hero island + wordmark + **"₹10,000 cash prize"** (largest text after the wordmark) + "Only 50 spots". Generated at build time. This is what people see when the link is shared on WhatsApp or Instagram DMs.                                                                                               |
| 15  | **Prize chest**         | 24×24, 3 frames                    | An original treasure chest: closed, lid opening, open with a stack of pixel coins and banknotes glowing inside. Used in the hero prize badge and the prize card.                                                                                                                                            |
| 16  | **₹ glyph sprite**      | 7px tall, matches the display font | Many pixel fonts have **no ₹ (U+20B9) glyph**. Check the chosen font. If the glyph is missing, draw a ₹ sprite and use a `<Rupee />` component wherever the amount appears in the display font, both in HTML and in the Satori ticket. Never let it fall back to a system font or show a missing-glyph box. |

### 5.3 Optional SFX (nice-to-have, Phase 8)

Tiny original 8-bit blips made with a jsfxr-style generator: tap, success chime. **Off by default.** Use a speaker toggle that is remembered in localStorage. Sounds play only after the user taps something (never on load).

### 5.4 Pixelated photo backgrounds

- Use the `unsplash` skill to search for and pick 3–5 photos: `sunrise sky clouds`, `pine forest mountains`, `meadow hills`, and `night sky stars` (for the server-full state). Prefer wide, uncluttered shots with a strong horizon.
- `scripts/pixelate-bg.ts` (sharp):
  1. Resize to about 1/10 width with `kernel: 'nearest'` (for example to 108px wide for a 1080px target).
  2. Quantize to a 16–24 colour palette biased toward the §4.3 sky and grass colours.
  3. Upscale back with `nearest`, then export AVIF and WebP at 1×/2× for 390px and 430px viewports.
- Layer: pixelated photo (back, slow parallax) → stepped sky bands overlay at about 40% → clouds → hero island → UI.

---

## 6. Pages, flows and states

### 6.1 Routes

| Route             | Purpose                                                          |
| ----------------- | ---------------------------------------------------------------- |
| `/`               | Landing + sign-up form (single page)                             |
| `/ticket/[token]` | Ticket view + save                                               |
| `/find`           | "Lost your ticket?" (email + phone lookup)                       |
| `/v/[token]`      | Verification page the ticket's QR code points to                 |
| `/terms`          | Full T&C + privacy notice (also opens as a Drawer from the form) |
| `/admin`          | Organizer dashboard (password-protected)                         |

### 6.2 `/` landing, top to bottom (mobile)

1. **Top bar:** small wordmark on the left, sound toggle on the right (only if §5.3 is built).
2. **Hero** (at most about 70% of the viewport, so the CTA is visible above the fold): floating island with Mu hopping on it, headline `{{EVENT_NAME}}`, then the **prize badge**, then a sub-line with date and venue, the **spots bar** (§5.2 #8), and a primary CTA **"Claim your spot"** that smooth-scrolls to the form and focuses the first field.
   - **Prize badge:** the prize chest sprite next to **"₹10,000 CASH PRIZE"** in the display font, in the Mu accent colour or gold on ink. After the headline, it is the most visually dominant element above the fold. At 375px it must stay on one line and be readable without zooming.
3. **Prize card** (short, between hero and form): "What's up for grabs". Large ₹10,000, one line on `{{PRIZE_FORMAT}}`, one line on `{{PRIZE_PAYOUT}}`, and a "Prize rules" link that opens the Terms drawer scrolled to the prize section (§8, item 10).
4. **Form** card (§6.3).
5. **Footer:** Instagram link `@mucraft.official`, contact, photo credits, the Mojang disclaimer (§4.2), and links to Terms/Privacy.

**Page states** (decided by the server, and re-checked on submit):

| State         | Trigger                                           | What shows                                                                                                                                               |
| ------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `not_open`    | now < `OPENS_AT`                                  | Countdown in pixel digits, form hidden, "Follow us on Instagram for the drop"                                                                            |
| `open`        | spots left > 10                                   | Normal                                                                                                                                                   |
| `almost_full` | 1–10 left                                         | Spots bar pulses gently; copy reads "Only N spots left"                                                                                                  |
| `full`        | taken ≥ 50                                        | Night-sky background, sleepy Mu, **"Server full"**, "All 50 spots are claimed. Follow @mucraft.official for the next one." Form hidden. Link to `/find`. |
| `closed`      | now > `CLOSES_AT`                                 | Like `full`, but the copy reads "Registrations closed"                                                                                                   |
| `already_in`  | localStorage holds a ticket token for this device | A "You're in!" card with a mini ticket preview, "View ticket" button, and a small "Register someone else" link that reveals the form                     |

The spots count comes from `GET /api/capacity`. Revalidate every 15s while the page is visible (pause when the tab is hidden).

### 6.3 Form fields and validation

Use one shared **zod schema** in `src/lib/schema.ts`, used by both client and server. **The server is the source of truth.**

| Field                   | Label (UI)                                          | Input                                                                                                                               | Rules                                                                                                                                                                                                                                                                                                                                       | Stored as                             |
| ----------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `name`                  | Your name                                           | `text`, `autocomplete="name"`, `autocapitalize="words"`                                                                             | trim, collapse spaces, 2–60 chars, Unicode letters, spaces and `.'-`                                                                                                                                                                                                                                                                        | as entered (trimmed)                  |
| `phone`                 | WhatsApp number                                     | country prefix (`+91` default, small select of common codes plus "Other") + `tel`, `inputmode="tel"`, `autocomplete="tel-national"` | `libphonenumber-js`: valid **mobile** number for the chosen country                                                                                                                                                                                                                                                                         | E.164 string, **unique**              |
| `email`                 | College email                                       | `email`, `inputmode="email"`, `autocomplete="email"`, `autocapitalize="off"`, `spellcheck=false`                                    | valid format; lowercase + trim. If `ALLOWED_EMAIL_DOMAINS` is set, the domain must **equal or end with** one of them. If it is empty, **reject** common free-mail domains (gmail, googlemail, yahoo, outlook, hotmail, live, icloud, me, proton, protonmail, rediffmail, aol, zoho, yandex, gmx). Error: "Use your official college email." | lowercase, **unique**                 |
| `mcEdition`             | Edition                                             | 2-option segmented control: Java / Bedrock                                                                                          | optional; required only if a username is entered                                                                                                                                                                                                                                                                                            | enum or null                          |
| `mcUsername`            | Minecraft username _(optional)_                     | `text`, `autocapitalize="off"`, `autocorrect="off"`                                                                                 | Java: `^[A-Za-z0-9_]{3,16}$`. Bedrock: 3–16 chars, letters, digits and single spaces                                                                                                                                                                                                                                                        | as entered, or null                   |
| `acceptTerms`           | "I've read and agree to the **Terms & Conditions**" | checkbox, **unchecked by default**                                                                                                  | must be `true`                                                                                                                                                                                                                                                                                                                              | `terms_version` + `terms_accepted_at` |
| `cf-turnstile-response` | (invisible)                                         | Cloudflare Turnstile, managed/invisible mode                                                                                        | verified server-side                                                                                                                                                                                                                                                                                                                        | not stored                            |
| `website`               | (hidden honeypot)                                   | visually hidden, `tabindex=-1`, `autocomplete=off`                                                                                  | must be empty, otherwise silently reject with a fake success delay                                                                                                                                                                                                                                                                          | not stored                            |

- Helper text under the phone field: "We'll add you to the event WhatsApp group."
- The "Terms & Conditions" link opens a **shadcn Drawer** (bottom sheet) containing §8, with a sticky **"I agree"** button that ticks the box and closes the sheet.
- Validate on blur, then on change once a field has errored. On submit, focus the first invalid field. Errors are linked with `aria-describedby` and announced through an `aria-live="polite"` region.
- Submit button: full width, sticky to the bottom safe area on small screens once the form is in view. Label **"Spawn in →"**. While submitting it shows the loading sprite and is disabled; double-submit is impossible.

### 6.4 Submit responses (server → UI)

| Server result            | HTTP                               | UI                                                                                            |
| ------------------------ | ---------------------------------- | --------------------------------------------------------------------------------------------- |
| success                  | 201 `{ token, ticketNumber }`      | Save the token in localStorage → success choreography (§9.4) → `/ticket/[token]`              |
| validation error         | 422 `{ fieldErrors }`              | Inline errors                                                                                 |
| duplicate email or phone | 409 `{ code: 'DUPLICATE', field }` | "This email/number is already registered." + **"Find my ticket"** link pre-filled for `/find` |
| full                     | 409 `{ code: 'FULL' }`             | Switch to the `full` state, with a kind "So close!" message                                   |
| not open / closed        | 403 `{ code }`                     | Switch state                                                                                  |
| bot / turnstile fail     | 400                                | "Couldn't verify you're human. Try again." + reset Turnstile                                  |
| rate limited             | 429                                | "Too many tries. Wait a minute and respawn."                                                  |
| server error             | 500                                | "Something broke on our side. Your spot wasn't taken. Try again." + retry button              |

### 6.5 `/find` (lost ticket)

Inputs: college email + WhatsApp number. Both must match an **active** registration → redirect to `/ticket/[token]`. Rate-limit to 5/min/IP. Use the same generic error for "not found" and "mismatch" to avoid leaking who is registered.

### 6.6 `/v/[token]` (verification, for check-in)

- **Public view:** big ✅ "Valid ticket", ticket #, name, Minecraft username, and status (active / cancelled / checked in at HH:MM). Invalid token → ❌ "Ticket not found". No phone or email ever shown.
- **Admin view** (admin session cookie present): also shows a **"Check in"** button (marks `checked_in_at`) and "Undo".

### 6.7 `/admin`

- Login: a single `ADMIN_PASSWORD` env var → sets a signed, httpOnly, SameSite=Strict session cookie (12h). Rate-limit the login.
- Dashboard: counts (claimed, checked in, cancelled), a search box, and a table (ticket #, name, phone, email, MC username, created, status, checked in).
- Actions: **Export CSV** (all fields, UTF-8 with BOM so Excel opens it cleanly), **Cancel registration** (frees the slot; confirm dialog), **Copy WhatsApp numbers** (newline-separated, for making the group).
- Mobile-usable too, since organizers will check people in on their phones at the door.

---

## 7. The ticket

### 7.1 Format

- **PNG, 1080×1920 (9:16)**. It saves cleanly to the camera roll **and** fits an Instagram story without cropping.
- Rendered **server-side** at `GET /api/ticket/[token]/image` using `next/og` (Satori), with the 4×/8× sprite PNGs from §5.1 and the self-hosted pixel font loaded as a TTF. Cache with `Cache-Control: public, max-age=31536000, immutable`, plus a version query param that changes if the registration changes (e.g. after cancellation).
- The same layout is also rendered as HTML on `/ticket/[token]` for the animated reveal. The PNG is what gets saved.

### 7.2 Layout (top → bottom)

1. Stepped dawn-sky band with clouds and the **MuCraft wordmark**.
2. **"ENTRY TICKET"** in the pixel display font + `{{EVENT_NAME}}`.
3. Big **"PLAYER #07 / 50"**, zero-padded, in the Mu accent colour, with a **"PLAYING FOR ₹10,000"** ribbon below it (small open chest sprite on the left, gold on ink).
4. A paper section (`#FFF6E0`) with pixel-stepped corners:
   - `NAME` → full name (auto-shrinks to fit 2 lines max)
   - `IGN` → Minecraft username + edition badge, or the row is hidden if empty
   - `WHEN` → `{{EVENT_DATE}}` · `WHERE` → `{{EVENT_VENUE}}`
5. A **perforation line** (pixel dots) with half-circle notches cut into both edges.
6. Stub: **QR code** (encodes `https://<site>/v/<token>`, error-correction M, rendered crisp with quiet zone) + human code **`MUC-7KQ2`**, and a rotated pink **"CLAIMED"** pixel stamp.
7. Bottom strip: Mu mascot cheering on a grass block, "@mucraft.official", and the tiny disclaimer.

**Never put the phone number or email on the ticket.** People will post it publicly.

### 7.3 Identifiers

- `token`: 22-char random (nanoid, URL-safe). Unguessable. Used in URLs and the QR code.
- `code`: `MUC-` + 4 chars of Crockford base32. Human-friendly, unique. Shown on the ticket for manual lookup in admin.
- `ticket_number`: 1–50 (§10.2).

### 7.4 Saving to the phone (critical; test in every target browser)

On `/ticket/[token]`, show the PNG as a full-width `<img>` (and keep the HTML version only for the reveal animation, then cross-fade to the `<img>`). Then:

1. **Primary button "Save ticket to Photos":**
   - If `navigator.canShare?.({ files: [file] })` → fetch the PNG → `new File([blob], 'mucraft-ticket-07.png', { type: 'image/png' })` → `navigator.share({ files: [file] })`. On iOS this opens the share sheet with **"Save Image"**; on Android it offers Photos, Files and so on.
   - Otherwise, on Android or desktop → trigger `<a href="/api/ticket/<token>/image?download=1" download>` (the server sends `Content-Disposition: attachment`).
2. **Always-visible fallback hint** below the button: "Or press and hold the ticket → **Save to Photos** / **Download image**." This is what works in **Instagram's in-app browser**, where downloads and Web Share are often blocked.
3. **In-app browser detection** (UA contains `Instagram`, `FBAN`, `FBAV`): show a small dismissible banner: "Saving not working? Tap ••• → **Open in browser**."
4. Secondary actions: **"Share to story"** (Web Share with the file, where supported) and **"Copy ticket link"**.
5. Note under the ticket: "Show this at the entry. Bring your college ID."

The ticket page must also work on a fresh device or after clearing storage. The token URL is the key, and `/find` recovers it.

---

## 8. Terms & Conditions (DRAFT — organizers must review and replace)

> Version `2026-12-v1`. Stored with each registration. Shown in the Drawer and at `/terms`. This is a starting draft, not legal advice. Have the organizers (and the college, if required) approve it.

1. **Eligibility.** Open to current students of `{{COLLEGE_NAME}}` with a valid official college email.
2. **Limited spots.** 50 spots, first come, first served. A ticket confirms your spot, subject to these terms.
3. **One per person.** One registration per person, email and phone number. Duplicate or fake registrations may be cancelled without notice.
4. **Entry.** Show your ticket (QR code) and college ID at entry. Tickets are personal and non-transferable.
5. **WhatsApp.** By registering, you agree to be added to the event WhatsApp group for updates. You can leave at any time.
6. **Conduct.** Be respectful to everyone, in person and on the server. Organizers may remove anyone who harasses others, cheats or disrupts the event.
7. **Changes.** Organizers may change the schedule or venue, or cancel. Updates will be posted on WhatsApp and @mucraft.official.
8. **Photos.** Photos and videos may be taken at the event and shared on MuCraft's social media. Tell an organizer if you'd prefer not to appear.
9. **Your data (privacy notice).** We collect your name, WhatsApp number, college email and (optionally) Minecraft username **only to run this event**: confirming your spot, contacting you, and checking you in. Only MuCraft organizers can see it. It is not sold or shared. It is deleted within `{{DATA_RETENTION_DAYS}}` days after the event. To see or delete your data earlier, contact `{{CONTACT}}`.
10. **Cash prize.** The prize is **₹10,000** in total: `{{PRIZE_FORMAT}}`. Only registered participants who attend and play are eligible. Before payout, winners must show their college ID, and it must match their registration. Payment is made by `{{PRIZE_PAYOUT}}` to an account in the winner's own name. Cheating, using someone else's ticket, or breaking these terms means losing the prize. The organizers' decision on winners is final. If the event is cancelled, the prize may be carried over to a rescheduled event. Organizers should confirm any tax requirements that apply to the payout.
11. **Not affiliated.** NOT AN OFFICIAL MINECRAFT EVENT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.

---

## 9. Motion choreography

All motion is built with Motion (`motion/react`) and follows the `motion` skill's guidance. **Reduced motion:** every item below falls back to a 150ms opacity fade. Nothing loops, there is no parallax and no confetti.

### 9.1 Ambient (landing)

- Hero island bobs on y: ±6px, 4s, `easeInOut`, infinite. Mu's idle sprite alternates frames at 2fps, and Mu **hops** every 5–8s (random).
- Clouds drift horizontally at 3 speeds (parallax depth). The pixelated photo background scrolls at 0.3× scroll speed.
- Sparkles twinkle on the mu-ore block (step animation).
- **Prize badge:** on first view, the chest lid opens (3 step frames), and a few coin particles pop up and fall back in. After that, a slow gold shine sweeps across "₹10,000" every 5s. Under reduced motion, show the open chest as a static image.
- Pause all loops when the tab is hidden or the hero is off-screen (IntersectionObserver).

### 9.2 Spots bar

- On first view, segments fill left → right with a 12ms stagger, then the counter rolls up to the number (spring, no overshoot past the real value).
- When polling finds a change, the newly claimed segments flash white once.
- In `almost_full`, a soft glow pulses every 2s.

### 9.3 Micro-interactions

- **Button press:** `whileTap` y +2px and the shadow collapses (80ms). It springs back on release.
- **Field focus:** the slot outline steps in (no tween; 2 frames). A valid field gets a tiny ✓ sprite pop (scale 0 → 1, spring).
- **Error:** a horizontal shake of 3 × 4px over 240ms, plus red notch corners.
- **Checkbox:** the tick draws in 3 pixel steps.
- **Submit loading:** 3 blocks cycle inside the button.

### 9.4 Success sequence (the hero moment; about 2.2s total, tap to skip)

1. (0ms) Form card scales to 0.96 and fades; the background dims slightly.
2. (150ms) The **3×3 crafting grid** appears in the centre, and blocks drop into the slots one by one (60ms stagger, each with a small bounce): grass, dirt, mu-ore…
3. (800ms) The grid flashes white (1 frame), the blocks "merge", and the **ticket** rises from the grid: y 40px → 0, scale 0.8 → 1, rotate −4° → 0°, spring (stiffness ~260, damping ~18).
4. (1100ms) Pixel confetti bursts (about 40 particles, gravity, 1.2s). The "CLAIMED" stamp slams in (scale 1.6 → 1, 120ms) with a 2px screen-shake.
5. (1300ms) A toast slides in from the top: "🎉 Spot secured! You're player #07. Good luck for the ₹10,000!" (sonner, custom styled).
6. (1600ms) The save button and hint fade up (stagger 80ms). Move focus to the **Save** button and announce "Registration complete. Your ticket number is 7" through the live region.
7. Ticket idle: a subtle diagonal shine sweep every 6s (stops under reduced motion).

### 9.5 Page transitions

`AnimatePresence` cross-fade + 8px slide between landing, ticket and full states. No transition on first load.

---

## 10. Backend

### 10.1 Stack

- **Next.js (App Router, latest stable) + TypeScript (strict) + Tailwind v4 + shadcn/ui + Motion.**
- **Postgres** (Neon or Supabase, free tier) via **Drizzle ORM** + drizzle-kit migrations.
- Hosting: **Vercel** (free tier is enough for 50 sign-ups).
- Anti-bot: **Cloudflare Turnstile**. Rate limiting: a small Postgres-backed limiter (no extra service), or Upstash if already available.
- Validation: zod. Phone numbers: libphonenumber-js. QR codes: `qrcode` (generate an SVG or PNG data URL for Satori).
- Package manager: pnpm.

### 10.2 Hard cap of 50 — must be race-proof

The cap must hold under concurrent submissions. Implement registration as **one Postgres function**, so it works even with HTTP-only serverless drivers that can't hold an interactive transaction:

```sql
create or replace function register_player(
  p_name text, p_phone text, p_email text,
  p_mc_username text, p_mc_edition text,
  p_terms_version text, p_ip_hash text, p_user_agent text,
  p_token text, p_code text
) returns table (status text, ticket_number int, token text)
language plpgsql as $$
declare
  v_capacity int;
  v_opens timestamptz;
  v_closes timestamptz;
  v_num int;
begin
  -- serialize all registrations
  perform pg_advisory_xact_lock(424242);

  select capacity, opens_at, closes_at into v_capacity, v_opens, v_closes
  from event_config where id = 1;

  if v_opens is not null and now() < v_opens then
    return query select 'NOT_OPEN', null::int, null::text; return;
  end if;
  if v_closes is not null and now() > v_closes then
    return query select 'CLOSED', null::int, null::text; return;
  end if;

  if exists (select 1 from registrations where status = 'active'
             and (email = p_email or phone_e164 = p_phone)) then
    return query select 'DUPLICATE', null::int, null::text; return;
  end if;

  -- smallest free ticket number 1..capacity among active rows
  select min(n) into v_num
  from generate_series(1, v_capacity) as n
  where n not in (select r.ticket_number from registrations r where r.status = 'active');

  if v_num is null then
    return query select 'FULL', null::int, null::text; return;
  end if;

  insert into registrations (ticket_number, token, code, name, phone_e164, email,
    mc_username, mc_edition, terms_version, terms_accepted_at, ip_hash, user_agent)
  values (v_num, p_token, p_code, p_name, p_phone, p_email,
    p_mc_username, p_mc_edition, p_terms_version, now(), p_ip_hash, p_user_agent);

  return query select 'OK', v_num, p_token;
end $$;
```

On top of the function, add **partial unique indexes** as a second line of defence (the API maps a violation to `DUPLICATE`):
`unique (email) where status='active'`, `unique (phone_e164) where status='active'`, `unique (ticket_number) where status='active'`, plus `unique (token)` and `unique (code)`.

### 10.3 Schema

```
event_config (singleton, id = 1)
  id int pk, capacity int default 50, opens_at timestamptz null, closes_at timestamptz null

registrations
  id uuid pk default gen_random_uuid()
  ticket_number int not null check (ticket_number between 1 and 50)
  token text not null unique
  code text not null unique
  name text not null
  phone_e164 text not null
  email text not null            -- lowercased
  mc_username text null
  mc_edition text null check (mc_edition in ('java','bedrock'))
  terms_version text not null
  terms_accepted_at timestamptz not null
  status text not null default 'active' check (status in ('active','cancelled'))
  checked_in_at timestamptz null
  ip_hash text null              -- sha256(ip + IP_HASH_SALT), for abuse only
  user_agent text null
  created_at timestamptz not null default now()
  cancelled_at timestamptz null

rate_limits
  key text pk, count int, window_start timestamptz
```

### 10.4 API

| Method & path                                | Auth                                                   | Notes                                                                 |
| -------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------- |
| `GET /api/capacity`                          | public                                                 | `{ capacity, taken, state }`. `s-maxage=5, stale-while-revalidate=10` |
| `POST /api/register`                         | public + Turnstile + rate limit (5/min/IP, 20/hour/IP) | Validates → calls `register_player` → maps the status to §6.4         |
| `GET /api/ticket/[token]/image`              | public (token is the secret)                           | PNG per §7. `?download=1` → attachment                                |
| `POST /api/find`                             | public + rate limit                                    | §6.5                                                                  |
| `GET /v/[token]`                             | public                                                 | server-rendered page                                                  |
| `POST /api/admin/login` / `logout`           | —                                                      | §6.7                                                                  |
| `GET /api/admin/registrations`               | admin                                                  | JSON list                                                             |
| `GET /api/admin/export.csv`                  | admin                                                  | CSV                                                                   |
| `POST /api/admin/registrations/[id]/cancel`  | admin                                                  | sets cancelled, frees the number                                      |
| `POST /api/admin/registrations/[id]/checkin` | admin                                                  | toggles `checked_in_at`                                               |

### 10.5 Env vars (`.env.example`)

```
DATABASE_URL=
NEXT_PUBLIC_SITE_URL=https://…
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
ADMIN_PASSWORD=
SESSION_SECRET=
IP_HASH_SALT=
ALLOWED_EMAIL_DOMAINS=
UNSPLASH_ACCESS_KEY=          # design/build time only; never exposed to client
```

### 10.6 Security and privacy

- Every input is validated server-side; the client is never trusted.
- No PII in URLs (only the random token), logs, analytics or the ticket image.
- Admin routes check the session in middleware. CSRF protection comes from SameSite=Strict + Origin header checks on POST.
- Security headers: CSP (allow the Turnstile domain), `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal.
- A `scripts/purge.ts` deletes personal data after the retention period (run manually or via Vercel cron).
- Analytics (optional): Vercel Analytics only, no PII, no cookies.
- **The cash prize raises the incentive to game sign-ups** (fake college emails, one person taking several spots to raise their odds). Turnstile, rate limits and the unique email and phone checks handle the bulk of it. The final check happens at payout: §8 item 10 requires the winner's college ID to match their registration. Admin should be able to see registrations sharing an `ip_hash`, as a soft signal for the organizers to review.

---

## 11. Mobile-first requirements

- Design at **375×812** first, then check 360×780, 390×844, 430×932 and 320×568 (small Android). Desktop gets a centred phone-width column (max about 480px) on a wide pixel-landscape backdrop. Don't design a separate desktop layout.
- Use `100dvh`, not `100vh`. Respect `env(safe-area-inset-*)`. Add `viewport-fit=cover` and set `theme-color` to the sky colour.
- Tap targets at least **44×44**, with at least 8px between targets. The primary CTA sits in the thumb zone.
- The keyboard must never cover the focused field (`scrollIntoView({ block: 'center' })` on focus, if needed). Use correct `inputmode`/`enterkeyhint` (`next` … `done`/`go`).
- No hover-only affordances. No horizontal scroll at any width.
- **Performance budget (landing, mobile, 4G throttled):** LCP ≤ 2.5s, CLS ≤ 0.05, INP ≤ 200ms, first-load JS ≤ 150KB gzipped, total page weight ≤ 600KB. Lighthouse mobile at least 90 on Performance, Accessibility, Best Practices and SEO.
- Works with JS-heavy features degraded: if Motion fails to load, the form still works.

---

## 12. Browser and device matrix (must pass)

| Environment                           | Why                                                   |
| ------------------------------------- | ----------------------------------------------------- |
| **Instagram in-app browser, iOS**     | Main traffic source. Saving falls back to long-press. |
| **Instagram in-app browser, Android** | Same.                                                 |
| Safari iOS 16+                        | Web Share with files → "Save Image"                   |
| Chrome Android (latest)               | Web Share / download                                  |
| Samsung Internet                      | Common on Indian Android phones                       |
| Chrome / Safari desktop               | Organizers, admin                                     |

---

## 13. Accessibility

- WCAG 2.2 AA. All form controls have visible labels (not placeholder-only).
- Pixel display font is never used for body text, errors or legal text.
- Decorative sprites are `aria-hidden`. The mascot and island have no alt text. The ticket `<img>` alt is "MuCraft entry ticket for {name}, player number {n} of 50".
- Visible focus styles on everything (the Mu-accent pixel outline).
- Screen-reader announcements for the spots count change (polite, at most once per minute), form errors, and success.
- Respect `prefers-reduced-motion` (§9) and `prefers-contrast: more` (thicker outlines, no background photo).

---

## 14. Build phases (do them in order; commit after each)

1. **Scaffold:** Next.js + TS strict + Tailwind v4 + pnpm, ESLint/Prettier. `shadcn init`. Install and load the four skills. Run impeccable's setup step with §3–§4 as the answers. Create `site.config.ts` with every §1 placeholder.
2. **Art pipeline:** sprite format + `build-sprites.ts` + `<Sprite>`. Draw block textures, the wordmark, Mu (all states) and UI-kit sprites. Unsplash sourcing + `pixelate-bg.ts` + `credits.json`. Build a `/dev/sprites` gallery page (dev-only) to review every asset at ×2/×4/×8.
3. **Design system:** tokens (colours, type scale, spacing, pixel borders and shadows) as CSS variables. Restyle the shadcn components into the pixel UI kit. Use impeccable to critique the kit before moving on.
4. **Data layer:** Drizzle schema, migrations, the `register_player` function, seed `event_config`. Write the concurrency test (§15) now and make it pass.
5. **Landing + form:** all page states, validation, Turnstile, honeypot, rate limiting, `/api/register`, `/api/capacity`, Terms drawer + `/terms`.
6. **Ticket:** HTML ticket, Satori PNG route, QR code, the save flow (§7.4), `/find`, `/v/[token]`.
7. **Motion + polish:** all of §9. Then run impeccable's audit → critique → polish on every screen and state at 375px, and fix all high/medium findings.
8. **Admin:** login, table, CSV, cancel, check-in, copy numbers. Optional SFX (§5.3).
9. **Hardening + deploy:** security headers, OG image, favicon set, `robots.txt` (index `/` only; `noindex` on `/ticket`, `/v`, `/admin`, `/find`), Lighthouse pass, device matrix QA, deploy to Vercel, smoke test in production with a test registration, then cancel it.

---

## 15. Acceptance criteria

**Capacity and data**

- [ ] A test fires **80 concurrent** valid, distinct registrations → **exactly 50** succeed with ticket numbers 1–50 (no gaps or duplicates) and 30 get `FULL`.
- [ ] The same email or phone twice → second gets `DUPLICATE` (case and whitespace differences in the email are treated as the same).
- [ ] Cancelling #07 in admin → the next registration receives #07. The capacity endpoint reflects it within 15s.
- [ ] Non-college email (e.g. gmail) is rejected with a clear message. Allowed domains (and their subdomains) are accepted.
- [ ] Unchecked terms → can't submit. `terms_version` and `terms_accepted_at` are stored.
- [ ] Honeypot filled or Turnstile missing → rejected; no row created.

**Ticket**

- [ ] "₹10,000" renders correctly (real ₹ symbol, no missing-glyph box, Indian number format) in the hero, prize card, ticket PNG and OG image.
- [ ] Sharing the site link in WhatsApp shows the OG image with the prize clearly readable.
- [ ] PNG is exactly 1080×1920, crisp (no blurred pixels), and shows the correct name, number, prize ribbon, IGN, event details, code and QR. **No phone or email on it.**
- [ ] Scanning the QR opens `/v/<token>` showing "Valid ticket".
- [ ] "Save ticket to Photos" works on Safari iOS (Save Image) and Chrome Android. The long-press fallback works in the Instagram in-app browser on both platforms.
- [ ] Revisiting `/` on the same device shows the "You're in!" state. `/find` recovers the ticket on a new device.

**UX and quality**

- [ ] A first-time user completes sign-up on a 375px phone in under 60 seconds, one-handed.
- [ ] All page states (`not_open`, `open`, `almost_full`, `full`, `closed`, `already_in`) can be forced via config and look intentional.
- [ ] Reduced motion: no loops, parallax or confetti; everything is still usable.
- [ ] Lighthouse mobile ≥ 90 ×4; budgets in §11 met.
- [ ] impeccable audit has no unresolved high/medium issues.
- [ ] No Mojang/Minecraft logos, textures, fonts or mob likenesses anywhere. The disclaimer is in the footer and on the ticket.
- [ ] Playwright e2e on iPhone 13 and Pixel 7 emulation covers: happy path, validation errors, duplicate, full, ticket save button present, find-my-ticket, and admin check-in.

---

## 16. Copy deck (starting point; tone is playful and clear)

- Hero headline: **"Join the server."** Sub: "{{EVENT_NAME}} · {{EVENT_DATE}} · {{EVENT_VENUE}}"
- Prize badge: **"₹10,000 CASH PRIZE"**
- Prize card: "**What's up for grabs:** ₹10,000 in cash. {{PRIZE_FORMAT}}. Only 50 players get a shot."
- Page `<title>` / meta description: "MuCraft · ₹10,000 cash prize · 50 spots only"
- CTA: **"Claim your spot"**
- Spots bar label: "**{taken} / 50** spots claimed"; almost full: "Only **{left}** spots left!"
- Form title: "Create your player"
- Submit: "Spawn in →"
- Ticket page title: "You're in, {firstName}!" Sub: "Save this ticket. You'll show it at the entry."
- Ticket page sub (add): "You're one of 50 playing for ₹10,000."
- Success toast: "Spot secured! You're player #{n}. Good luck for the ₹10,000!"
- Full: "**Server full.** All 50 spots are claimed. Follow @mucraft.official so you're first in line next time."
- Closed: "Registrations are closed. See you at the event!"
- Not open: "Spots drop in {countdown}."
- Generic error: "Something broke on our side. Your spot wasn't taken. Try again."
