import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import QRCode from "qrcode";
import { sprites, type SpriteName } from "@/generated/sprites";

/** Helpers shared by the ticket PNG and the OG image (Satori via next/og). */

const fontDir = join(process.cwd(), "assets/fonts");
let fontsP: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]> | null = null;

export function ogFonts() {
  fontsP ??= Promise.all([
    readFile(join(fontDir, "silkscreen-latin-400-normal.woff")),
    readFile(join(fontDir, "atkinson-hyperlegible-latin-400-normal.woff")),
    readFile(join(fontDir, "atkinson-hyperlegible-latin-700-normal.woff")),
  ]).then(([px, body, bodyBold]) => [
    { name: "Silkscreen", data: px, weight: 400 as const, style: "normal" as const },
    { name: "Atkinson", data: body, weight: 400 as const, style: "normal" as const },
    { name: "Atkinson", data: bodyBold, weight: 700 as const, style: "normal" as const },
  ]);
  return fontsP;
}

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

/** Sprite frame → crisp SVG data URI (one rect per pixel run), for <img> in Satori. */
export function spriteUri(name: SpriteName, frame = 0, tint?: string): string {
  const s = sprites[name];
  const runs = s.frames?.[frame];
  if (!runs) throw new Error(`sprite ${name} is not inline`);
  const rects = runs.map(([x, y, w, fill]) => `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${tint ?? fill}"/>`).join("");
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}" width="${s.w}" height="${s.h}" shape-rendering="crispEdges">${rects}</svg>`,
  );
}

export const spriteSize = (name: SpriteName) => ({ w: sprites[name].w, h: sprites[name].h });

/** QR as integer-module rects (error correction M, 2-module quiet zone) → crisp at any whole scale. */
export function qrUri(text: string, ink = "#1B1A24"): { uri: string; modules: number } {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const q = 2;
  let rects = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) rects += `<rect x="${x + q}" y="${y + q}" width="1" height="1"/>`;
  const size = n + q * 2;
  return {
    uri: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><g fill="${ink}">${rects}</g></svg>`,
    ),
    modules: size,
  };
}
