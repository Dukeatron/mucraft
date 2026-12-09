# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

College students, roughly 17–24, mostly in India (phone numbers default to +91, times shown in IST). More than 90% are on phones, arriving from an Instagram story or the `@mucraft.official` bio link, so most visits open inside Instagram's in-app browser (iOS WKWebView / Android WebView). They should finish sign-up in under 60 seconds, one-handed. Organizers are a second, small audience: they use a password-protected admin page, often on their phones at the door, to view, export, cancel and check in registrations.

## Product Purpose

A sign-up site for a MuCraft event that takes exactly 50 registrations. Each person gives name, WhatsApp number, official college email, an optional Minecraft username, and accepts the terms. On success they get a pixel-art entry ticket they can save to their phone's photos as proof and post to their story tagging `@mucraft.official`. The event has a ₹10,000 cash prize, which is the main hook and must be unmissable on the landing page, the ticket and the link preview. When the 50th spot is taken the site shows a "Server full" state. Success: the person feels "I got in, and I'm playing for ₹10,000!"

## Positioning

A "join the server" sign-up: copy and UI use light multiplayer-game metaphors (spawn in, slots, server full, respawn) in an original pixel/voxel visual language that evokes blocky games without copying any of them. The ticket is the product's payoff, a collectible proof of a limited slot (player #N of 50).

## Operating Context

Arrival from an Instagram bio link, mostly on mid-range Android and iPhones, often on 4G, inside an in-app browser where downloads and Web Share can be blocked (long-press save is the fallback). Tickets are verified at the door by QR code plus college ID. Registration window, capacity and prize payout are run by the organizers; personal data is deleted after a retention period.

## Capabilities and Constraints

- Capacity is fixed at 50, race-proof, with ticket numbers 1–50 reused when a registration is cancelled.
- Form: name, WhatsApp number (E.164, unique), official college email (unique; domain allow-list or free-mail blocklist), optional Minecraft **Java** username (the event is Java-only; no edition picker), terms acceptance; Turnstile and honeypot against bots.
- Routes: landing (Overworld), details form (Nether), ticket (End), ticket view and saveable 1080×1920 PNG, lost-ticket lookup, QR verification page, terms/privacy, admin.
- Prize amount is ₹10,000 (Indian number format; the ₹ glyph must never fall back to a system font).
- Legal: not an official Minecraft event; all art must be original (no Mojang/Minecraft textures, logo, font, mobs or UI); footer disclaimer verbatim. "Minecraft" must not appear in the page title or logo; "MuCraft" is the brand.
- No phone number or email may ever appear on the ticket, in URLs, logs or analytics.
- Undecided inputs (see `site.config.ts`): event name, date, venue, college name, allowed email domains, registration window, final T&C wording, contact, data retention days, prize format and payout.

## Brand Commitments

The name is "MuCraft" with Instagram handle `@mucraft.official`. No pre-existing logo, colours or fonts are binding: the original pixel wordmark and the pink "Mu" mascot are the provisional working identity; the interactive accent (buttons, focus, checked states) is a textured nether-portal purple and may be replaced if the organizers supply a brand.

## Evidence on Hand

None. There are no testimonials, past-event photos, attendance numbers or press, and none may be invented. The only real facts are the capacity (50), the prize (₹10,000) and the organizer's Instagram handle.

## Product Principles

1. The ₹10,000 prize is the hook; it is legible at a glance everywhere the event is shown.
2. Speed and one-thumb ergonomics beat decoration: the form is finished in under a minute.
3. The server is the source of truth for capacity, validation and identity; the UI never promises a spot it hasn't secured.
4. The ticket is private-by-design: shareable publicly because it carries no contact details.
5. Everything visual is original; the game metaphor is a flavour, never a copy.

## Accessibility & Inclusion

WCAG 2.2 AA. Visible labels on every control (no placeholder-only), 16px+ inputs, 44×44 tap targets, `prefers-reduced-motion` and `prefers-contrast: more` respected, pixel display font never used for body, error or legal text, screen-reader announcements for errors, spots count changes and success.

## Decisions since SPEC1

These supersede the spec where they conflict (2026-12-09):

1. Java-only event: the Minecraft username field has no Java/Bedrock picker and validates Java names only; no `edition` column.
2. No Unsplash or photo backgrounds: all backdrops are original pixel art from the sprite pipeline (tiled textures + CSS bands). `scripts/pixelate-bg.ts`, `art/bg`, `public/bg` and `UNSPLASH_ACCESS_KEY` are removed.
3. Primary buttons are nether-portal purple with the animated `portal` sprite as their face texture (cream text, ink shadow). Pink is reserved for Mu and the wordmark.
4. One dimension per page: landing = Overworld (sky, grass, island), details form = Nether (red sky, netherrack, blackstone cards), confirmation ticket and lost-ticket lookup = End (violet-black sky, stars, end stone). The form is its own page, reached from "Claim your spot".
5. Headings take their colour and shadow from the page theme; never ink text with a white offset shadow on a mid or dark background.
6. Custom checkboxes: the sprite never intercepts pointer events, and the whole 44×44 target is a label for the input.
7. Event: Sunday 13 December 2026, 10 AM, Speakeasy, CDS Corporate Tower. The prize is paid as an MU Reimbursement.
8. 60 seats in total. The first 10 sign-ups are a hidden buffer: they keep tickets #1–#10 and don't move the public "x / 50" counter. Numbering restarts at #1 for the next 50. Internally `ticket_number` is the 1–60 serial; `displayTicketNumber()` maps it for tickets, and admin/CSV mark buffer rows.
9. Terms are the organizers' MU-Craft Terms & Conditions and Guidelines (`mucraft-tc.docx`, version 2026-12-v2). There is no separate privacy page or link.
10. Admin can wipe all registrations and rate limits (typed "RESET" confirmation).
