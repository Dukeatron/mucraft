import { Canvas, C, defFromCanvases, type Hex, type SpriteDef } from "../lib";

/** Draw a 0/1 bitmap (rows of '1' = filled) in one colour. */
function bitmap(
  rows: string[],
  colour: Hex,
  w = rows[0].length,
  h = rows.length,
) {
  const cv = new Canvas(w, h);
  rows.forEach((r, y) =>
    [...r.padEnd(w, "0")].forEach(
      (ch, x) => ch === "1" && cv.set(x, y, colour),
    ),
  );
  return cv;
}

/** ₹ glyph, 5px tall to match Silkscreen digits (the font has no U+20B9, SPEC §5.2 #16). Tinted via CSS mask. */
export const rupee: SpriteDef = defFromCanvases(
  [
    bitmap(
      ["11111", "00010", "11111", "00100", "00011"],
      "#FFFFFF",
    ),
  ],
  { fps: 0 },
);

/** Sparkle: 5x5, 4 frames. */
export const sparkle: SpriteDef = defFromCanvases(
  [
    bitmap(["00000", "00000", "00100", "00000", "00000"], C.white),
    bitmap(["00000", "00100", "01110", "00100", "00000"], C.goldLt),
    bitmap(["00100", "00100", "11111", "00100", "00100"], C.white),
    bitmap(["00000", "01010", "00100", "01010", "00000"], C.goldLt),
  ],
  { fps: 6 },
);

/** End-sky star: 5x5, twinkles between two frames. */
export const star: SpriteDef = defFromCanvases(
  [
    bitmap(["00000", "00000", "00100", "00000", "00000"], "#E9DCFF"),
    bitmap(["00000", "00100", "01110", "00100", "00000"], "#E9DCFF"),
  ],
  { fps: 2 },
);

/** Cloud: 24x10 */
const cloud = new Canvas(24, 10);
cloud.paint(
  [
    "........wwww............",
    "......wwwwwwww....wwww..",
    "....wwwwwwwwwwwwwwwwwwww",
    "..wwwwwwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwwwwwwwww",
    "ssssssssssssssssssssssss",
  ],
  { w: "#FFFFFF", s: "#DCEFFC" },
);
export const cloudSprite: SpriteDef = defFromCanvases([cloud], { fps: 0 });

/** Checkbox 12x12: empty, checked (SPEC §5.2 #7). */
function box(checked: boolean) {
  const cv = new Canvas(12, 12);
  cv.rect(0, 0, 12, 12, C.ink);
  cv.rect(2, 2, 8, 8, checked ? C.portal : C.paper);
  cv.rect(2, 2, 8, 1, checked ? C.portalLt : "#D9CFB4");
  if (checked) {
    for (const [x, y] of [
      [3, 6],
      [4, 7],
      [5, 8],
      [6, 7],
      [7, 6],
      [8, 5],
      [9, 4],
    ] as const)
      cv.set(x, y, C.white);
    for (const [x, y] of [
      [3, 7],
      [4, 8],
      [5, 9],
      [6, 8],
      [7, 7],
      [8, 6],
    ] as const)
      cv.set(x, y, C.white);
  }
  // pixel-notched corners
  for (const [x, y] of [
    [0, 0],
    [11, 0],
    [0, 11],
    [11, 11],
  ] as const)
    cv.set(x, y, null);
  return cv;
}
export const checkbox: SpriteDef = defFromCanvases([box(false), box(true)], {
  fps: 0,
  states: { empty: [0], checked: [1] },
});

/** Valid-field tick 8x8 */
export const tick: SpriteDef = defFromCanvases(
  [
    bitmap(
      [
        "00000001",
        "00000011",
        "10000110",
        "11001100",
        "01111000",
        "00110000",
        "00000000",
        "00000000",
      ],
      "#2E9E3F",
    ),
  ],
  { fps: 0 },
);

/** Loading blocks 3 frames (3 blocks cycling) 14x4 */
function loadFrame(active: number) {
  const cv = new Canvas(14, 4);
  [0, 5, 10].forEach((x, i) =>
    cv.rect(x, 0, 4, 4, i === active ? C.white : "#7B6A86"),
  );
  return cv;
}
export const loading: SpriteDef = defFromCanvases(
  [loadFrame(0), loadFrame(1), loadFrame(2)],
  { fps: 6 },
);

// ---- 12x12 icons -----------------------------------------------------------
const I = (rows: string[], colour: Hex = C.ink) => bitmap(rows, colour, 12, 12);

export const icons: Record<string, SpriteDef> = {
  "icon-chat": defFromCanvases(
    [
      I([
        "............",
        ".1111111111.",
        "11........11",
        "11.1.1.1..11",
        "11........11",
        "11........11",
        ".1111111111.",
        "..1.........",
        "..11........",
        "...11.......",
        "............",
        "............",
      ]),
    ],
    { fps: 0 },
  ),
  "icon-mail": defFromCanvases(
    [
      I([
        "............",
        "111111111111",
        "11........11",
        "1.1......1.1",
        "1..1....1..1",
        "1...1111...1",
        "1....11....1",
        "1..1....1..1",
        "1.1......1.1",
        "111111111111",
        "............",
        "............",
      ]),
    ],
    { fps: 0 },
  ),
  "icon-controller": defFromCanvases(
    [
      I([
        "............",
        "............",
        "..11111111..",
        ".1111111111.",
        "111.1111.111",
        "11...11.1.11",
        "111.1111.111",
        "111111111111",
        "11111..11111",
        ".111....111.",
        "............",
        "............",
      ]),
    ],
    { fps: 0 },
  ),
  "icon-heart": defFromCanvases(
    [
      I(
        [
          "............",
          "............",
          ".1111..1111.",
          "111111111111",
          "111111111111",
          "111111111111",
          ".1111111111.",
          "..11111111..",
          "...111111...",
          "....1111....",
          ".....11.....",
          "............",
        ],
        C.mu,
      ),
    ],
    { fps: 0 },
  ),
  "icon-lock": defFromCanvases(
    [
      I([
        "............",
        "...111111...",
        "..11....11..",
        "..11....11..",
        "..11....11..",
        ".11111111111",
        ".1111111111.",
        ".1111111111.",
        ".11111..111.",
        ".1111111111.",
        ".1111111111.",
        "............",
      ]),
    ],
    { fps: 0 },
  ),
  "icon-info": defFromCanvases(
    [
      I([
        "............",
        "...111111...",
        "..11111111..",
        ".1111..1111.",
        ".11111111111",
        ".1111..1111.",
        ".1111..1111.",
        ".1111..1111.",
        "..11111111..",
        "...111111...",
        "............",
        "............",
      ]),
    ],
    { fps: 0 },
  ),
  "icon-close": defFromCanvases(
    [
      I([
        "............",
        ".11......11.",
        "..11....11..",
        "...11..11...",
        "....1111....",
        ".....11.....",
        "....1111....",
        "...11..11...",
        "..11....11..",
        ".11......11.",
        "............",
        "............",
      ]),
    ],
    { fps: 0 },
  ),
  "icon-download": defFromCanvases(
    [
      I([
        "............",
        ".....11.....",
        ".....11.....",
        ".....11.....",
        ".111.11.111.",
        "..1111111...",
        "...111111...",
        "....1111....",
        ".....11.....",
        "11111111111.",
        "111111111111",
        "............",
      ]),
    ],
    { fps: 0 },
  ),
};
