import { defFromCanvases, type SpriteDef } from "../lib";
import { TEXTURES, portal } from "./textures";

const one = (
  cv: ReturnType<(typeof TEXTURES)[keyof typeof TEXTURES]>,
): SpriteDef => defFromCanvases([cv], { fps: 0 });

export const blocks: Record<string, SpriteDef> = {
  "grass-top": one(TEXTURES.grassTop()),
  "grass-side": one(TEXTURES.grassSide()),
  dirt: one(TEXTURES.dirt()),
  stone: one(TEXTURES.stone()),
  planks: one(TEXTURES.planks()),
  "mu-ore": one(TEXTURES.muOre()),
  netherrack: one(TEXTURES.netherrack()),
  blackstone: one(TEXTURES.blackstone()),
  obsidian: one(TEXTURES.obsidian()),
  "end-stone": one(TEXTURES.endStone()),
  /** Animated nether-portal swirl: button face texture (4 frames, 4 fps). */
  portal: defFromCanvases([0, 1, 2, 3].map((f) => portal(f)), { fps: 4 }),
};
