import { defFromCanvases, type SpriteDef } from "../lib";
import { TEXTURES } from "./textures";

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
};
