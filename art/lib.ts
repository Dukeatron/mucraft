/**
 * Tiny pixel-drawing toolkit used to author sprites in code (SPEC §5.1).
 * Everything here is original: no Mojang/Minecraft assets are referenced.
 */

export type Hex = string;

export interface SpriteDef {
  /** char -> hex colour, '.' (or null) = transparent */
  palette: Record<string, string | null>;
  /** frames[i] = array of equal-length strings (rows) */
  frames: string[][];
  /** 0 = static. Otherwise frames advance at this rate with step timing. */
  fps: number;
  /** Large sprites are emitted as files only (not inlined in the JS manifest). */
  inline?: boolean;
  /** Optional named frame ranges, e.g. { idle: [0,1], hop: [2] } */
  states?: Record<string, number[]>;
}

/** Deterministic PRNG so builds are reproducible. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(h: Hex): [number, number, number] {
  const s = h.replace("#", "");
  return [
    parseInt(s.slice(0, 2), 16),
    parseInt(s.slice(2, 4), 16),
    parseInt(s.slice(4, 6), 16),
  ];
}
export function rgbToHex(r: number, g: number, b: number): Hex {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}
/** Multiply brightness (f<1 darker, f>1 lighter). */
export function shade(h: Hex, f: number): Hex {
  const [r, g, b] = hexToRgb(h);
  return rgbToHex(r * f, g * f, b * f);
}

const CHARS =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=?@~^!";

export class Canvas {
  readonly px: (Hex | null)[];
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.px = new Array(w * h).fill(null);
  }
  inb(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  set(x: number, y: number, c: Hex | null) {
    if (this.inb(x, y)) this.px[y * this.w + x] = c;
  }
  get(x: number, y: number): Hex | null {
    return this.inb(x, y) ? this.px[y * this.w + x] : null;
  }
  rect(x: number, y: number, w: number, h: number, c: Hex | null) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  /** Paint rows of chars using a palette map (space and '.' skip). */
  paint(rows: string[], pal: Record<string, Hex | null>, ox = 0, oy = 0) {
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch === "." || ch === " ") return;
        const c = pal[ch];
        if (c === undefined)
          throw new Error(`paint: no palette entry for "${ch}"`);
        if (c) this.set(ox + i, oy + j, c);
      }),
    );
  }
  /** Copy another canvas on top (transparent pixels skipped). */
  blit(src: Canvas, ox = 0, oy = 0) {
    for (let j = 0; j < src.h; j++)
      for (let i = 0; i < src.w; i++) {
        const c = src.get(i, j);
        if (c) this.set(ox + i, oy + j, c);
      }
  }
  /** Swap one colour for another (used for outlines/tints). */
  replace(from: Hex, to: Hex | null) {
    for (let i = 0; i < this.px.length; i++)
      if (this.px[i] === from) this.px[i] = to;
  }
  clone() {
    const c = new Canvas(this.w, this.h);
    c.px.splice(0, c.px.length, ...this.px);
    return c;
  }
  /** Encode to text grid + palette. */
  encode(pal?: Map<Hex, string>): { rows: string[]; pal: Map<Hex, string> } {
    const map = pal ?? new Map<Hex, string>();
    const rows: string[] = [];
    for (let y = 0; y < this.h; y++) {
      let row = "";
      for (let x = 0; x < this.w; x++) {
        const c = this.get(x, y);
        if (!c) {
          row += ".";
          continue;
        }
        let ch = map.get(c);
        if (!ch) {
          ch = CHARS[map.size];
          if (!ch) throw new Error("Too many colours for one sprite");
          map.set(c, ch);
        }
        row += ch;
      }
      rows.push(row);
    }
    return { rows, pal: map };
  }
}

/** Build a SpriteDef from one or more canvases of identical size. */
export function defFromCanvases(
  canvases: Canvas[],
  opts: Pick<SpriteDef, "fps" | "inline" | "states"> = { fps: 0 },
): SpriteDef {
  const pal = new Map<Hex, string>();
  const frames = canvases.map((c) => c.encode(pal).rows);
  const palette: Record<string, string | null> = { ".": null };
  for (const [hex, ch] of pal) palette[ch] = hex;
  return {
    palette,
    frames,
    fps: opts.fps,
    inline: opts.inline,
    states: opts.states,
  };
}

/** Validate that every row has equal length and every char has a palette entry. */
export function validate(name: string, d: SpriteDef) {
  const w = d.frames[0][0].length;
  const h = d.frames[0].length;
  d.frames.forEach((f, fi) => {
    if (f.length !== h)
      throw new Error(`${name} frame ${fi}: height ${f.length} != ${h}`);
    f.forEach((row, ri) => {
      if (row.length !== w)
        throw new Error(
          `${name} frame ${fi} row ${ri}: width ${row.length} != ${w}`,
        );
      for (const ch of row)
        if (!(ch in d.palette))
          throw new Error(`${name}: char "${ch}" not in palette`);
    });
  });
  return { w, h };
}

/** Brand palette (SPEC §4.3). */
export const C = {
  skyTop: "#7EC8F2",
  skyBot: "#BFE6FF",
  grass: "#5DBB3F",
  grassDk: "#3E8E2A",
  dirt: "#8B5A2B",
  dirtDk: "#5E3B1A",
  stone: "#8A8F98",
  stoneDk: "#4A4E57",
  ink: "#1B1A24",
  paper: "#FFF6E0",
  mu: "#FF5FA2",
  muDk: "#C93C7C",
  muLt: "#FF9CC7",
  portal: "#5B1FA6",
  portalDk: "#2A0B4F",
  portalLt: "#8A3EE0",
  gold: "#FFC933",
  goldDk: "#C98A12",
  goldLt: "#FFE680",
  white: "#FFFFFF",
  red: "#E5484D",
} as const;

/** 1px outline around all opaque pixels (4-neighbour). Canvas must have a margin. */
export function outline(cv: Canvas, colour: Hex = C.ink) {
  const add: [number, number][] = [];
  for (let y = 0; y < cv.h; y++)
    for (let x = 0; x < cv.w; x++) {
      if (cv.get(x, y)) continue;
      if (
        cv.get(x - 1, y) ||
        cv.get(x + 1, y) ||
        cv.get(x, y - 1) ||
        cv.get(x, y + 1)
      )
        add.push([x, y]);
    }
  for (const [x, y] of add) cv.set(x, y, colour);
}
