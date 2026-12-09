import { Canvas, C, defFromCanvases, outline, type SpriteDef } from "../lib";

type Eyes = "dot" | "happy" | "sleep";
type Mouth = "smile" | "open" | "flat";

function mu(o: {
  y0: number;
  h?: number;
  eyes: Eyes;
  mouth: Mouth;
  arms?: boolean;
  zzz?: boolean;
}) {
  const cv = new Canvas(16, 16);
  const { y0, eyes, mouth } = o;
  const h = o.h ?? 11;
  const blush = "#FF8FBB";
  cv.rect(2, y0, 12, h, C.mu);
  cv.rect(2, y0, 12, 1, C.muLt); // lit top
  cv.rect(2, y0, 1, h, C.muLt); // lit left
  cv.rect(13, y0, 1, h, C.muDk); // shaded right
  cv.rect(2, y0 + h - 2, 12, 2, C.muDk); // shaded bottom
  cv.set(2, y0 + h - 2, C.muDk);
  // feet
  cv.rect(4, y0 + h, 2, 1, C.muDk);
  cv.rect(10, y0 + h, 2, 1, C.muDk);
  // eyes
  if (eyes === "dot") {
    cv.rect(5, y0 + 3, 2, 2, C.ink);
    cv.rect(9, y0 + 3, 2, 2, C.ink);
    cv.set(5, y0 + 3, C.white);
    cv.set(9, y0 + 3, C.white);
  } else if (eyes === "happy") {
    for (const x of [4, 9]) {
      cv.set(x, y0 + 4, C.ink);
      cv.set(x + 1, y0 + 3, C.ink);
      cv.set(x + 2, y0 + 3, C.ink);
      cv.set(x + 3, y0 + 4, C.ink);
    }
  } else {
    cv.rect(4, y0 + 4, 3, 1, C.ink);
    cv.rect(9, y0 + 4, 3, 1, C.ink);
  }
  cv.rect(3, y0 + 6, 2, 1, blush);
  cv.rect(11, y0 + 6, 2, 1, blush);
  if (mouth === "smile") {
    cv.rect(7, y0 + 7, 2, 1, C.ink);
    cv.set(6, y0 + 6, C.ink);
    cv.set(9, y0 + 6, C.ink);
  } else if (mouth === "open") {
    cv.rect(6, y0 + 6, 4, 3, C.ink);
    cv.rect(7, y0 + 8, 2, 1, C.red);
  } else {
    cv.rect(7, y0 + 7, 2, 1, C.ink);
  }
  if (o.arms) {
    cv.rect(0, y0 - 1, 2, 4, C.mu);
    cv.rect(14, y0 - 1, 2, 4, C.mu);
    cv.set(0, y0 - 1, C.muLt);
    cv.set(14, y0 - 1, C.muLt);
    cv.set(1, y0 + 2, C.muDk);
    cv.set(15, y0 + 2, C.muDk);
  }
  outline(cv);
  if (o.zzz) {
    for (const [x, y] of [
      [12, 0],
      [13, 0],
      [14, 0],
      [13, 1],
      [12, 2],
      [13, 2],
      [14, 2],
    ] as const)
      cv.set(x, y, C.white);
  }
  return cv;
}

/** Mascot "Mu": original cube critter. frames: 0,1 idle · 2 hop · 3 cheer · 4 sleepy */
const muDef: SpriteDef = defFromCanvases(
  [
    mu({ y0: 3, eyes: "dot", mouth: "smile" }),
    mu({ y0: 4, h: 10, eyes: "dot", mouth: "smile" }),
    mu({ y0: 1, eyes: "dot", mouth: "open" }),
    mu({ y0: 3, eyes: "happy", mouth: "open", arms: true }),
    mu({ y0: 4, h: 10, eyes: "sleep", mouth: "flat", zzz: true }),
  ],
  { fps: 0, states: { idle: [0, 1], hop: [2], cheer: [3], sleepy: [4] } },
);
export default muDef;
