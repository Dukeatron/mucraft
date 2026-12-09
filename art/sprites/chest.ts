import { Canvas, C, defFromCanvases, outline } from "../lib";

const wood = "#A8672C";
const woodLt = "#C98A45";
const woodDk = "#6B3F1A";
const metal = "#B7BCC6";
const inside = "#2A1A10";
const bill = "#6CC24A";
const billDk = "#3E8E2A";

function base(cv: Canvas) {
  cv.rect(3, 13, 18, 9, wood);
  cv.rect(3, 13, 18, 1, woodLt);
  cv.rect(3, 20, 18, 2, woodDk);
  cv.rect(3, 13, 1, 9, woodLt);
  cv.rect(20, 13, 1, 9, woodDk);
  // metal bands + lock
  cv.rect(6, 13, 2, 9, metal);
  cv.rect(16, 13, 2, 9, metal);
  cv.rect(11, 14, 2, 3, C.gold);
  cv.set(11, 14, C.goldLt);
  cv.set(12, 16, C.goldDk);
}

function coins(cv: Canvas, y: number) {
  // stacked coins
  for (const [x, w, dy] of [
    [5, 6, 0],
    [6, 5, 1],
    [13, 6, 0],
    [12, 7, 1],
  ] as const) {
    cv.rect(x, y + dy, w, 1, C.gold);
    cv.rect(x, y + dy + 1, w, 1, C.goldDk);
    cv.set(x + 1, y + dy, C.goldLt);
  }
}

const f0 = new Canvas(24, 24);
base(f0);
// closed lid
f0.rect(3, 7, 18, 6, woodLt);
f0.rect(4, 6, 16, 1, woodLt);
f0.rect(3, 12, 18, 1, woodDk);
f0.rect(6, 7, 2, 6, metal);
f0.rect(16, 7, 2, 6, metal);
f0.rect(11, 11, 2, 2, C.goldDk);
outline(f0);

const f1 = new Canvas(24, 24);
base(f1);
f1.rect(4, 11, 16, 2, inside);
// lid lifted & tilted back
f1.rect(3, 4, 18, 5, woodLt);
f1.rect(3, 8, 18, 1, woodDk);
f1.rect(6, 4, 2, 5, metal);
f1.rect(16, 4, 2, 5, metal);
// glint through the crack
for (const x of [8, 11, 14]) f1.set(x, 11, C.goldLt);
f1.set(10, 10, C.white);
outline(f1);

const f2 = new Canvas(24, 24);
// open lid standing at back
f2.rect(4, 1, 16, 6, woodLt);
f2.rect(4, 6, 16, 1, woodDk);
f2.rect(7, 1, 2, 6, metal);
f2.rect(15, 1, 2, 6, metal);
base(f2);
f2.rect(4, 8, 16, 5, inside);
// banknotes poking up
f2.rect(8, 5, 6, 5, bill);
f2.rect(8, 5, 6, 1, "#A5E37F");
f2.rect(10, 7, 2, 2, billDk);
f2.rect(13, 6, 5, 4, "#57B238");
f2.rect(14, 7, 2, 2, billDk);
coins(f2, 10);
// sparkles
for (const [x, y] of [
  [3, 3],
  [20, 4],
  [12, 0],
  [2, 9],
  [21, 9],
] as const)
  f2.set(x, y, C.white);
outline(f2);

/** Prize chest, 24x24, 3 frames (closed → opening → open). Step timing only. */
export default defFromCanvases([f0, f1, f2], {
  fps: 0,
  states: { closed: [0], opening: [1], open: [2] },
});
