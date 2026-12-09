import { ImageResponse } from "next/og";
import { siteConfig } from "@/site.config";
import { ogFonts, spriteSize, spriteUri } from "@/lib/server/og";
import type { SpriteName } from "@/generated/sprites";

export const alt = "MuCraft: ₹10,000 cash prize, 50 spots only";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function Px({ name, scale, frame = 0, tint }: { name: SpriteName; scale: number; frame?: number; tint?: string }) {
  const { w, h } = spriteSize(name);
  return <img src={spriteUri(name, frame, tint)} width={w * scale} height={h * scale} alt="" />;
}

/** Link preview (WhatsApp/Instagram): the prize must be readable at thumbnail size. */
export default async function OG() {
  return new ImageResponse(
    <div style={{ width: 1200, height: 630, display: "flex", flexDirection: "column", fontFamily: "Silkscreen", background: "#7EC8F2" }}>
      <div style={{ display: "flex", flexDirection: "column", position: "absolute", inset: 0 }}>
        {["#7EC8F2", "#96D3F6", "#ADDFFA", "#BFE6FF"].map((c) => (
          <div key={c} style={{ flex: 1, background: c }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, display: "flex", flexDirection: "column" }}>
        <div style={{ height: 24, background: "#5DBB3F" }} />
        <div style={{ height: 10, background: "#3E8E2A" }} />
        <div style={{ flex: 1, background: "#8B5A2B" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "56px 70px 0", position: "relative" }}>
        <Px name="wordmark" scale={10} />
        <div style={{ fontSize: 40, color: "#1B1A24" }}>{`${siteConfig.capacity} SPOTS ONLY`}</div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          margin: "60px 70px 0",
          padding: "26px 40px",
          background: "#1B1A24",
          border: "8px solid #C98A12",
          alignSelf: "flex-start",
          position: "relative",
        }}
      >
        <Px name="chest" frame={2} scale={6} />
        <div style={{ display: "flex", alignItems: "center", marginLeft: 34, color: "#FFC933", fontSize: 120 }}>
          <Px name="rupee" scale={20} tint="#FFC933" />
          <span style={{ marginLeft: 22 }}>10,000</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 30, color: "#FFF6E0", fontSize: 44, lineHeight: 1 }}>
          <span>CASH</span>
          <span>PRIZE</span>
        </div>
      </div>
      <div style={{ display: "flex", margin: "34px 70px 0", fontSize: 48, color: "#1B1A24", position: "relative" }}>JOIN THE SERVER.</div>
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
