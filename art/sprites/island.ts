import { Canvas, C, defFromCanvases, outline, shade } from "../lib";
import { TEXTURES } from "./textures";

/**
 * Isometric floating island (SPEC §5.2 #3), rendered per-pixel from the 16x16
 * block textures with face shading 100% / 80% / 65% (top / left / right).
 * 5x5 footprint, tapering stone underside, a tiny tree and a glowing mu-ore block.
 */
const WB = 16; // cube width in px
const HD = WB / 2; // top diamond height
const HS = WB / 2; // side height

type Tex = Canvas;
interface BlockKind {
  top: Tex;
  left: Tex;
  right?: Tex;
}

const grassTop = TEXTURES.grassTop();
const grassSide = TEXTURES.grassSide();
const dirt = TEXTURES.dirt();
const stone = TEXTURES.stone();
const planks = TEXTURES.planks();
const ore = TEXTURES.muOre();
const leaves = new Canvas(16, 16);
for (let y = 0; y < 16; y++)
  for (let x = 0; x < 16; x++) {
    const c = grassTop.get(x, y)!;
    leaves.set(
      x,
      y,
      (x * 7 + y * 13) % 5 === 0 ? shade(C.grassDk, 0.85) : shade(c, 0.82),
    );
  }

const KINDS = {
  grass: { top: grassTop, left: grassSide, right: grassSide },
  dirt: { top: dirt, left: dirt },
  stone: { top: stone, left: stone },
  trunk: { top: planks, left: planks },
  leaves: { top: leaves, left: leaves },
  ore: { top: ore, left: ore },
} satisfies Record<string, BlockKind>;
type Kind = keyof typeof KINDS;

function cube(kind: Kind): Canvas {
  const k: BlockKind = KINDS[kind];
  const cv = new Canvas(WB, HD + HS);
  const clamp = (n: number) => Math.max(0, Math.min(15, n));
  for (let py = 0; py < HD + HS; py++)
    for (let px = 0; px < WB; px++) {
      const dx = px + 0.5 - WB / 2;
      const dy = py + 0.5 - HD / 2;
      if (Math.abs(dx) / (WB / 2) + Math.abs(dy) / (HD / 2) <= 1) {
        const u = dx / WB + dy / HD;
        const v = dy / HD - dx / WB;
        cv.set(
          px,
          py,
          k.top.get(
            clamp(Math.floor((u + 0.5) * 16)),
            clamp(Math.floor((v + 0.5) * 16)),
          ),
        );
        continue;
      }
      if (px < WB / 2) {
        const edge = HD / 2 + (px + 0.5) / 2;
        const ty = Math.floor(((py + 0.5 - edge) / HS) * 16);
        if (ty >= 0 && ty < 16) {
          const c = k.left.get(
            clamp(Math.floor(((px + 0.5) / (WB / 2)) * 16)),
            ty,
          );
          if (c) cv.set(px, py, shade(c, 0.8));
        }
      } else {
        const i = px - WB / 2;
        const edge = HD - (i + 0.5) / 2;
        const ty = Math.floor(((py + 0.5 - edge) / HS) * 16);
        if (ty >= 0 && ty < 16) {
          const c = (k.right ?? k.left).get(
            clamp(Math.floor(((i + 0.5) / (WB / 2)) * 16)),
            ty,
          );
          if (c) cv.set(px, py, shade(c, 0.65));
        }
      }
    }
  return cv;
}

const N = 5;
const cubes = Object.fromEntries(
  (Object.keys(KINDS) as Kind[]).map((k) => [k, cube(k)]),
) as Record<Kind, Canvas>;

const blocks: { x: number; y: number; z: number; kind: Kind }[] = [];
// tapering underside: 1x1 stone → 3x3 stone/dirt → 5x5 dirt → 5x5 grass
blocks.push({ x: 2, y: 2, z: 0, kind: "stone" });
for (let x = 1; x <= 3; x++)
  for (let y = 1; y <= 3; y++)
    blocks.push({ x, y, z: 1, kind: (x + y) % 3 === 0 ? "stone" : "dirt" });
for (let x = 0; x < N; x++)
  for (let y = 0; y < N; y++) {
    const corner = (x === 0 || x === N - 1) && (y === 0 || y === N - 1);
    if (!corner) blocks.push({ x, y, z: 2, kind: "dirt" }); // notched corners
  }
for (let x = 0; x < N; x++)
  for (let y = 0; y < N; y++) blocks.push({ x, y, z: 3, kind: "grass" });
// tree at (1,1): 2-high trunk, plus-shaped canopy, cap
blocks.push({ x: 1, y: 1, z: 4, kind: "trunk" });
blocks.push({ x: 1, y: 1, z: 5, kind: "trunk" });
for (let x = 0; x <= 2; x++)
  for (let y = 0; y <= 2; y++) {
    if ((x === 0 || x === 2) && (y === 0 || y === 2)) continue; // trim corners
    blocks.push({ x, y, z: 6, kind: "leaves" });
  }
blocks.push({ x: 1, y: 1, z: 7, kind: "leaves" });
// the brand block, sitting on the grass
blocks.push({ x: 3, y: 3, z: 4, kind: "ore" });

const MARGIN = 2;
const maxZ = Math.max(...blocks.map((b) => b.z));
const W = (N - 1) * 2 * (WB / 2) + WB + MARGIN * 2;
const baseY = maxZ * HS + MARGIN;
const H = baseY + (N - 1) * 2 * (HD / 2) + HD + HS + MARGIN;

const cv = new Canvas(W, H);
blocks
  .sort((a, b) => a.z - b.z || a.x + a.y - (b.x + b.y) || a.x - b.x)
  .forEach((b) => {
    const sx = MARGIN + (b.x - b.y + (N - 1)) * (WB / 2);
    const sy = (b.x + b.y) * (HD / 2) - b.z * HS + baseY;
    cv.blit(cubes[b.kind], sx, sy);
  });
outline(cv);

export default defFromCanvases([cv], { fps: 0, inline: false });
