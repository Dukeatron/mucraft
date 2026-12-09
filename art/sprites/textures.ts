import { Canvas, C, rng, shade, type Hex } from "../lib";

/** Weighted-noise 16x16 texture. */
function noise(seed: number, colors: [Hex, number][], size = 16): Canvas {
  const r = rng(seed);
  const total = colors.reduce((a, [, w]) => a + w, 0);
  const cv = new Canvas(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let t = r() * total;
      for (const [c, w] of colors) {
        if ((t -= w) <= 0) {
          cv.set(x, y, c);
          break;
        }
      }
    }
  return cv;
}

export function grassTop(): Canvas {
  const cv = noise(11, [
    [C.grass, 6],
    [C.grassDk, 3],
    [shade(C.grass, 1.15), 2],
  ]);
  return cv;
}

export function dirt(): Canvas {
  const cv = noise(23, [
    [C.dirt, 7],
    [C.dirtDk, 2],
    [shade(C.dirt, 1.18), 2],
  ]);
  // a few darker pebbles (2px)
  const r = rng(77);
  for (let i = 0; i < 4; i++) {
    const x = Math.floor(r() * 14);
    const y = Math.floor(r() * 15);
    cv.set(x, y, C.dirtDk);
    cv.set(x + 1, y, C.dirtDk);
  }
  return cv;
}

export function stone(): Canvas {
  const cv = noise(37, [
    [C.stone, 7],
    [shade(C.stone, 0.88), 3],
    [shade(C.stone, 1.12), 2],
  ]);
  // short cracks
  const r = rng(91);
  for (let i = 0; i < 3; i++) {
    const x = Math.floor(r() * 12);
    const y = Math.floor(r() * 14);
    cv.set(x, y, C.stoneDk);
    cv.set(x + 1, y + 1, C.stoneDk);
    cv.set(x + 2, y + 1, C.stoneDk);
  }
  return cv;
}

export function grassSide(): Canvas {
  const cv = dirt();
  const r = rng(5);
  const grassA = noise(11, [
    [C.grass, 6],
    [C.grassDk, 3],
    [shade(C.grass, 1.15), 2],
  ]);
  // grass cap rows 0..3, ragged hang down to 5
  for (let x = 0; x < 16; x++) {
    const hang = 3 + Math.floor(r() * 3); // 3..5 rows
    for (let y = 0; y < hang; y++) cv.set(x, y, grassA.get(x, y));
    cv.set(x, hang - 1, C.grassDk);
  }
  return cv;
}

export function planks(): Canvas {
  const base = "#C8964F";
  const cv = new Canvas(16, 16);
  const r = rng(3);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const t = r();
      cv.set(
        x,
        y,
        t < 0.18 ? shade(base, 0.92) : t < 0.3 ? shade(base, 1.08) : base,
      );
    }
  const seam = shade(base, 0.62);
  for (const y of [3, 7, 11, 15])
    for (let x = 0; x < 16; x++) cv.set(x, y, seam);
  // staggered vertical joints
  const joints: [number, number][] = [
    [4, 0],
    [11, 4],
    [6, 8],
    [13, 12],
  ];
  for (const [x, y0] of joints)
    for (let y = y0; y < y0 + 3; y++) cv.set(x, y, seam);
  return cv;
}

export function muOre(): Canvas {
  const cv = stone();
  const pink = C.mu;
  const lt = C.muLt;
  const dk = C.muDk;
  // hand-placed ore flecks: 2x2 clusters with a highlight
  const clusters: [number, number][] = [
    [2, 2],
    [9, 1],
    [5, 7],
    [11, 8],
    [2, 11],
    [8, 12],
  ];
  for (const [x, y] of clusters) {
    cv.rect(x, y, 3, 2, pink);
    cv.set(x, y, lt);
    cv.set(x + 2, y + 1, dk);
    cv.set(x + 1, y + 2, dk);
  }
  return cv;
}

/**
 * Nether-portal swirl (UI button face). Tileable 16x16, `frame` 0..3 shifts the
 * phase so the four frames loop. Built from wrapped sine waves + seeded jitter.
 */
export function portal(frame = 0): Canvas {
  // Kept in a dark-to-mid range so cream button text stays >= 4:1 on every pixel.
  const pal: Hex[] = ["#2A0B4F", "#3E1283", "#561CA0", "#6E2CC4", "#9256E8"];
  const cv = new Canvas(16, 16);
  const r = rng(131);
  const T = Math.PI * 2;
  const ph = (frame / 4) * T;
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const u = x / 16;
      const v = y / 16;
      const w =
        Math.sin(T * (u + v) + 1.6 * Math.sin(T * (v - u) + ph) - ph) * 0.65 +
        Math.sin(T * 2 * v + ph) * 0.35 +
        (r() - 0.5) * 0.35;
      const i = Math.max(0, Math.min(4, Math.floor((w + 1.1) * 2.3)));
      cv.set(x, y, pal[i]);
    }
  return cv;
}

export function netherrack(): Canvas {
  const cv = noise(61, [
    ["#6E2323", 6],
    ["#4F1717", 4],
    ["#8C3434", 2],
  ]);
  const r = rng(62);
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(r() * 15);
    const y = Math.floor(r() * 15);
    cv.set(x, y, "#331010");
    cv.set(x + 1, y, "#331010");
  }
  return cv;
}

export function blackstone(): Canvas {
  const cv = noise(71, [
    ["#2A2530", 6],
    ["#1D1922", 4],
    ["#3A3442", 2],
  ]);
  // faint reddish veins
  const r = rng(72);
  for (let i = 0; i < 3; i++) {
    const x = Math.floor(r() * 13);
    const y = Math.floor(r() * 15);
    for (let k = 0; k < 3; k++) cv.set(x + k, y + (k === 1 ? 1 : 0), "#4A2A33");
  }
  return cv;
}

export function obsidian(): Canvas {
  const cv = noise(81, [
    ["#140C22", 6],
    ["#0C0716", 4],
    ["#2B1847", 2],
  ]);
  const r = rng(82);
  for (let i = 0; i < 4; i++)
    cv.set(Math.floor(r() * 16), Math.floor(r() * 16), "#5B3A8C");
  return cv;
}

export function endStone(): Canvas {
  const cv = noise(91, [
    ["#E8E4A8", 6],
    ["#D4CF8C", 4],
    ["#F4F1C6", 2],
  ]);
  const r = rng(92);
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(r() * 15);
    const y = Math.floor(r() * 15);
    cv.set(x, y, "#B5AF6E");
    cv.set(x + 1, y + 1, "#C2BC7A");
  }
  return cv;
}

export const TEXTURES = {
  grassTop,
  grassSide,
  dirt,
  stone,
  planks,
  muOre,
  netherrack,
  blackstone,
  obsidian,
  endStone,
};
