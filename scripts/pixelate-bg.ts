/**
 * Pixelated backgrounds (SPEC §5.4).
 *  1. Take photos from art/bg/src/<name>.jpg (sourced with the unsplash skill;
 *     metadata in art/bg/credits.json). Missing photos get a procedural placeholder
 *     so the pipeline and layout work before real photos are sourced.
 *  2. Downscale to ~1/10 width with nearest-neighbour, quantize to ≤20 colours.
 *  3. Upscale back with nearest, export AVIF + WebP at 390/430 × 1×/2×.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const srcDir = path.join(root, "art/bg/src");
const outDir = path.join(root, "public/bg");
const NAMES = ["sunrise", "forest", "meadow", "night"] as const;
const TARGETS = [390, 780, 430, 860]; // 390/430 at 1x and 2x
const ASPECT = 16 / 9; // portrait: height = width * 16/9

function placeholderSvg(
  name: (typeof NAMES)[number],
  w: number,
  h: number,
): string {
  const rnd = (() => {
    let a = name.length * 7919;
    return () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296;
  })();
  const stops: Record<string, string[]> = {
    sunrise: ["#FFD9A8", "#FFB3C8", "#9FD3F5", "#6FB8EE"],
    forest: ["#BFE6FF", "#8FCDF2", "#5E9E73", "#2F6B45"],
    meadow: ["#BFE6FF", "#9ED8F7", "#7FCB5A", "#4E9F35"],
    night: ["#0B1030", "#17214F", "#2B3A7A", "#3E4F9A"],
  };
  const s = stops[name];
  const bands = s
    .map(
      (c, i) =>
        `<rect y="${(i * h) / 4}" width="${w}" height="${h / 4 + 1}" fill="${c}"/>`,
    )
    .join("");
  let decor = "";
  if (name === "night") {
    for (let i = 0; i < 90; i++)
      decor += `<rect x="${rnd() * w}" y="${rnd() * h * 0.7}" width="${6 + rnd() * 8}" height="${6 + rnd() * 8}" fill="#FFF7C2" opacity="${0.4 + rnd() * 0.6}"/>`;
    decor += `<circle cx="${w * 0.75}" cy="${h * 0.18}" r="${w * 0.09}" fill="#F4F1D0"/>`;
  } else {
    for (let i = 0; i < 6; i++)
      decor += `<ellipse cx="${rnd() * w}" cy="${h * (0.12 + rnd() * 0.4)}" rx="${w * (0.12 + rnd() * 0.12)}" ry="${w * 0.04}" fill="#fff" opacity="0.85"/>`;
    const hill = name === "forest" ? "#2F6B45" : "#4E9F35";
    decor += `<path d="M0 ${h * 0.78} Q ${w * 0.25} ${h * 0.68} ${w * 0.5} ${h * 0.76} T ${w} ${h * 0.74} V ${h} H 0 Z" fill="${hill}"/>`;
    decor += `<path d="M0 ${h * 0.88} Q ${w * 0.3} ${h * 0.8} ${w * 0.6} ${h * 0.87} T ${w} ${h * 0.85} V ${h} H 0 Z" fill="#3E8E2A"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${bands}${decor}</svg>`;
}

async function main() {
  fs.mkdirSync(srcDir, { recursive: true });
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const creditsPath = path.join(root, "art/bg/credits.json");
  const credits: {
    name: string;
    unsplashId?: string;
    photographer?: string;
    profileUrl?: string;
  }[] = fs.existsSync(creditsPath)
    ? JSON.parse(fs.readFileSync(creditsPath, "utf8"))
    : [];

  for (const name of NAMES) {
    const file = ["jpg", "jpeg", "png", "webp"]
      .map((e) => path.join(srcDir, `${name}.${e}`))
      .find(fs.existsSync);
    const input = file
      ? sharp(file)
      : sharp(
          Buffer.from(placeholderSvg(name, 1080, Math.round(1080 * ASPECT))),
        );
    const sourced = Boolean(file);
    for (const W of TARGETS) {
      const H = Math.round(W * ASPECT);
      const baseW = Math.max(16, Math.round(W / 10));
      const baseH = Math.round(baseW * ASPECT);
      const small = await input
        .clone()
        .resize(baseW, baseH, {
          fit: "cover",
          position: "bottom",
          kernel: "nearest",
        })
        .png({ palette: true, colours: 20, dither: 0 })
        .toBuffer();
      const big = sharp(small).resize(W, H, { kernel: "nearest" });
      await big
        .clone()
        .avif({ quality: 55, effort: 6 })
        .toFile(path.join(outDir, `${name}-${W}.avif`));
      await big
        .clone()
        .webp({ quality: 70, effort: 6 })
        .toFile(path.join(outDir, `${name}-${W}.webp`));
    }
    if (!sourced && !credits.find((c) => c.name === name))
      credits.push({
        name,
        photographer: undefined,
        unsplashId: undefined,
        profileUrl: undefined,
      });
  }
  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2) + "\n");
  console.log(
    `backgrounds → public/bg (${fs.readdirSync(outDir).length} files)`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
