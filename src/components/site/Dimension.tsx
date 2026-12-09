import type { ReactNode } from "react";
import { WipeEnd } from "./WipeEnd";
import { Footer } from "./Footer";

export type Dim = "overworld" | "nether" | "end";

/** Deterministic sprite-pixel starfield (4px stars, some with a cross glint) on a 240px tile. */
const STARS = (() => {
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let rects = "";
  for (let i = 0; i < 22; i++) {
    const x = Math.floor(r() * 58) * 4;
    const y = Math.floor(r() * 58) * 4;
    const big = r() < 0.3;
    const c = r() < 0.5 ? "#E9DCFF" : "#C58BFF";
    rects += `<rect x="${x}" y="${y}" width="4" height="4" fill="${c}"/>`;
    if (big) rects += `<g fill="${c}" opacity=".55"><rect x="${x - 4}" y="${y}" width="12" height="4"/><rect x="${x}" y="${y - 4}" width="4" height="12"/></g>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" shape-rendering="crispEdges">${rects}</svg>`;
  return `url("data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}")`;
})();

/**
 * One dimension per page (PRODUCT.md): Overworld landing, Nether details form,
 * End ticket. Sets the theme tokens, the fixed pixel backdrop and the footer.
 */
export function Dimension({ dim, night = false, children, footer = true }: { dim: Dim; night?: boolean; children: ReactNode; footer?: boolean }) {
  return (
    <div className="dim" data-dim={dim} data-night={night ? "1" : "0"} style={{ ["--stars" as string]: STARS }}>
      <div className="world" aria-hidden="true" />
      <div className="phone">
        {children}
        {footer && <Footer />}
      </div>
      <WipeEnd />
    </div>
  );
}
