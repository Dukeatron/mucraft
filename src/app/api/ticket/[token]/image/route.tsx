import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { siteConfig, formatInr, displayTicketNumber } from "@/site.config";
import { db } from "@/lib/server/db";
import { ticketByToken } from "@/db/registry";
import { ogFonts, qrUri, spriteSize, spriteUri } from "@/lib/server/og";
import type { SpriteName } from "@/generated/sprites";

/** GET /api/ticket/[token]/image: the 1080×1920 ticket PNG (SPEC §7). Never shows phone or email. */

const INK = "#1B1A24";
const PAPER = "#FFF6E0";
const GOLD = "#FFC933";
const ACCENT_LT = "#C58BFF";
const ACCENT_DK = "#4A1590";
const SKY = ["#7EC8F2", "#96D3F6", "#ADDFFA", "#BFE6FF"];

function Px({ name, scale, frame = 0, tint, style }: { name: SpriteName; scale: number; frame?: number; tint?: string; style?: React.CSSProperties }) {
  const { w, h } = spriteSize(name);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={spriteUri(name, frame, tint)} width={w * scale} height={h * scale} style={style} alt="" />;
}

/** "PLAYING FOR ₹10,000": the ₹ is a sprite because the pixel font has no U+20B9. */
function Prize({ size, color }: { size: number; color: string }) {
  const amount = formatInr().replace(/[^\d,]/g, "");
  const s = Math.round(size / 8);
  return (
    <div style={{ display: "flex", alignItems: "center", color, fontSize: size, fontFamily: "Silkscreen" }}>
      <Px name="rupee" scale={s} tint={color} style={{ marginRight: s * 2 }} />
      <span>{amount}</span>
    </div>
  );
}

function nameSize(name: string) {
  const n = name.length;
  return n <= 12 ? 84 : n <= 18 ? 68 : n <= 26 ? 56 : 46;
}

export async function GET(req: NextRequest, ctx: RouteContext<"/api/ticket/[token]/image">) {
  const { token } = await ctx.params;
  const t = await ticketByToken(await db(), token);
  if (!t || t.status !== "active") return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const num = String(displayTicketNumber(t.ticket_number)).padStart(2, "0");
  const qr = qrUri(`${siteConfig.siteUrl.replace(/\/$/, "")}/v/${t.token}`);
  const qrScale = Math.floor(270 / qr.modules);
  const showIgn = !!t.mc_username;

  const img = new ImageResponse(
    <div style={{ width: 1080, height: 1920, display: "flex", flexDirection: "column", background: INK, padding: 24, fontFamily: "Atkinson" }}>
      {/* 1. sky band + wordmark */}
      <div style={{ position: "relative", height: 300, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: 1032, height: 300, display: "flex", flexDirection: "column" }}>
          {SKY.map((c) => (
            <div key={c} style={{ flex: 1, background: c }} />
          ))}
        </div>
        <Px name="cloud" scale={6} style={{ position: "absolute", left: 40, top: 28 }} />
        <Px name="cloud" scale={8} style={{ position: "absolute", right: 30, bottom: 20 }} />
        <Px name="wordmark" scale={14} style={{ position: "relative" }} />
      </div>

      {/* 2. ink block: number + prize ribbon */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 40px 48px", color: PAPER }}>
        <div style={{ fontFamily: "Silkscreen", fontSize: 72, letterSpacing: 2 }}>ENTRY TICKET</div>
        <div style={{ fontSize: 40, color: "#D8D2E6", marginTop: 8 }}>{siteConfig.eventName}</div>
        <div style={{ display: "flex", alignItems: "baseline", fontFamily: "Silkscreen", color: ACCENT_LT, marginTop: 28 }}>
          <span style={{ fontSize: 104 }}>{`PLAYER #${num}`}</span>
          <span style={{ fontSize: 48, color: "#E3CCFF", marginLeft: 20 }}>{`/ ${siteConfig.capacity}`}</span>
        </div>
        <div
          style={{ display: "flex", alignItems: "center", marginTop: 28, background: "#2B2740", border: `6px solid #C98A12`, padding: "14px 30px 14px 18px" }}
        >
          <Px name="chest" frame={2} scale={3} style={{ marginRight: 20 }} />
          <span style={{ fontFamily: "Silkscreen", fontSize: 48, color: GOLD, marginRight: 18 }}>PLAYING FOR</span>
          <Prize size={48} color={GOLD} />
        </div>
      </div>

      {/* 3. paper: name / IGN / when-where */}
      <div style={{ display: "flex", flexDirection: "column", background: PAPER, color: INK, padding: "40px 56px 32px", gap: 22 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 5, color: "#5B556B" }}>NAME</div>
          <div
            style={{
              fontFamily: "Silkscreen",
              fontSize: nameSize(t.name),
              lineHeight: 1.05,
              marginTop: 6,
              maxHeight: nameSize(t.name) * 2.2,
              overflow: "hidden",
            }}
          >
            {t.name.toUpperCase()}
          </div>
        </div>
        {showIgn && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 5, color: "#5B556B" }}>IGN</div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 4 }}>
              <span style={{ fontSize: 52, fontWeight: 700 }}>{t.mc_username}</span>
              <span style={{ marginLeft: 18, background: "#5DBB3F", padding: "2px 14px", fontSize: 28, fontWeight: 700 }}>JAVA</span>
            </div>
          </div>
        )}
        <div style={{ display: "flex" }}>
          {[
            ["WHEN", siteConfig.eventDate],
            ["WHERE", siteConfig.eventVenue],
          ].map(([k, val]) => (
            <div key={k} style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 20 }}>
              <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 5, color: "#5B556B" }}>{k}</div>
              <div style={{ fontSize: 46, fontWeight: 700, marginTop: 4 }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. perforation with notches cut into both edges */}
      <div style={{ position: "relative", height: 40, display: "flex", alignItems: "center", background: PAPER }}>
        <div style={{ position: "absolute", left: -24, top: 0, width: 48, height: 40, background: INK }} />
        <div style={{ position: "absolute", right: -24, top: 0, width: 48, height: 40, background: INK }} />
        <div style={{ display: "flex", marginLeft: 48, marginRight: 48, flex: 1, justifyContent: "space-between" }}>
          {Array.from({ length: 34 }, (_, i) => (
            <div key={i} style={{ width: 12, height: 12, background: INK }} />
          ))}
        </div>
      </div>

      {/* 5. stub: QR + code + stamp */}
      <div
        style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", background: PAPER, padding: "16px 56px", gap: 44, overflow: "hidden" }}
      >
        <div style={{ display: "flex", padding: 10, background: "#fff", border: `8px solid ${INK}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr.uri} width={qr.modules * qrScale} height={qr.modules * qrScale} alt="" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div
            style={{
              display: "flex",
              transform: "rotate(-8deg)",
              border: `10px solid ${ACCENT_DK}`,
              color: ACCENT_DK,
              fontFamily: "Silkscreen",
              fontSize: 48,
              padding: "2px 20px",
              letterSpacing: 4,
              marginBottom: 34,
            }}
          >
            CLAIMED
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 5, color: "#5B556B" }}>CODE</div>
          <div style={{ fontFamily: "Silkscreen", fontSize: 72, color: INK, marginTop: 6 }}>{t.code}</div>
        </div>
      </div>

      {/* 6. bottom strip */}
      <div style={{ display: "flex", alignItems: "flex-end", padding: "28px 40px 34px", color: PAPER, gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Px name="mu" frame={3} scale={8} />
          <div style={{ width: 128, height: 40, overflow: "hidden", display: "flex" }}>
            <Px name="grass-top" scale={8} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 46, fontWeight: 700 }}>{`@${siteConfig.instagramHandle}`}</div>
          <div style={{ fontSize: 23, color: "#CFC9DC", marginTop: 8, lineHeight: 1.3 }}>{siteConfig.disclaimer}</div>
        </div>
      </div>
    </div>,
    { width: 1080, height: 1920, fonts: await ogFonts() },
  );

  const headers = new Headers(img.headers);
  const versioned = req.nextUrl.searchParams.has("v");
  headers.set("Cache-Control", versioned ? "public, max-age=31536000, immutable" : "public, max-age=60");
  headers.set("X-Robots-Tag", "noindex");
  if (req.nextUrl.searchParams.get("download") === "1") {
    headers.set("Content-Disposition", `attachment; filename="mucraft-ticket-${num}.png"`);
  }
  return new Response(img.body, { status: 200, headers });
}
