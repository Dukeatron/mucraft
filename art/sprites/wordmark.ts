import { Canvas, C, defFromCanvases } from "../lib";

/** Original 5x7 pixel glyph set for the MUCRAFT wordmark (SPEC §5.2 #1). */
const GLYPHS: Record<string, string[]> = {
  M: [
    "1000001",
    "1100011",
    "1010101",
    "1001001",
    "1000001",
    "1000001",
    "1000001",
  ],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
};

const WORD = "MUCRAFT";
const GAP = 1;
const glyphW = (ch: string) => GLYPHS[ch][0].length;
const W =
  [...WORD].reduce((a, ch) => a + glyphW(ch), 0) + (WORD.length - 1) * GAP + 3; // + extrusion & outline room
const H = 7 + 2 + 2;

const cv = new Canvas(W, H);
const side = new Canvas(W, H);
const face = new Canvas(W, H);
let cursor = 1;
[...WORD].forEach((ch, i) => {
  const ox = cursor;
  cursor += glyphW(ch) + GAP;
  const colour = i < 2 ? C.mu : C.paper; // "MU" pink, "CRAFT" cream
  const sideColour = i < 2 ? C.muDk : "#C9B98F";
  GLYPHS[ch].forEach((row, y) =>
    [...row].forEach((bit, x) => {
      if (bit !== "1") return;
      face.set(ox + x, 1 + y, colour);
      side.set(ox + x + 1, 1 + y + 1, sideColour); // 1px "block side"
    }),
  );
});
cv.blit(side);
cv.blit(face);
// ink outline
const out = cv.clone();
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (cv.get(x, y)) continue;
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
      [-1, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
    ] as const)
      if (cv.get(x + dx, y + dy)) {
        out.set(x, y, C.ink);
        break;
      }
  }
export default defFromCanvases([out], { fps: 0 });
