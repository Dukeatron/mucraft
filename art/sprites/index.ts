import { validate, type SpriteDef } from "../lib";
import mu from "./characters";
import chest from "./chest";
import island from "./island";
import wordmark from "./wordmark";
import { blocks } from "./blocks";
import {
  rupee,
  sparkle,
  star,
  cloudSprite,
  checkbox,
  tick,
  loading,
  icons,
} from "./ui";

/** Registry of every sprite. Name -> definition. Kebab-case names. */
export const registry: Record<string, SpriteDef> = {
  wordmark,
  island,
  mu,
  chest,
  rupee,
  sparkle,
  star,
  cloud: cloudSprite,
  checkbox,
  tick,
  loading,
  ...blocks,
  ...icons,
};

for (const [name, def] of Object.entries(registry)) validate(name, def);
