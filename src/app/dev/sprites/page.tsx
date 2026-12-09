import { notFound } from "next/navigation";
import { Sprite } from "@/components/pixel/Sprite";
import { sprites, type SpriteName } from "@/generated/sprites";

export const metadata = {
  title: "Sprite gallery (dev)",
  robots: { index: false },
};

/** Dev-only gallery to review every asset at ×2/×4/×8 (SPEC §14 phase 2). */
export default function SpriteGallery() {
  if (process.env.NODE_ENV === "production") notFound();
  const names = Object.keys(sprites) as SpriteName[];
  return (
    <main className="min-h-dvh bg-[#BFE6FF] p-4 text-[#1B1A24]">
      <h1 className="mb-4 text-xl font-bold">
        Sprite gallery — {names.length} sprites
      </h1>
      <div className="flex flex-col gap-6">
        {names.map((name) => {
          const m = sprites[name];
          const big = m.w > 40;
          return (
            <section
              key={name}
              className="border-2 border-[#1B1A24] bg-white/60 p-3"
            >
              <h2 className="mb-2 font-mono text-sm">
                {name}{" "}
                <span className="opacity-60">
                  {m.w}×{m.h} · {m.frameCount}f
                </span>
              </h2>
              <div className="flex flex-wrap items-end gap-4 overflow-x-auto">
                {(big ? [1, 2] : [2, 4, 8]).map((s) => (
                  <div key={s} className="flex flex-col items-start gap-1">
                    <Sprite name={name} scale={s} />
                    <span className="font-mono text-xs">×{s}</span>
                  </div>
                ))}
                {Array.from(
                  { length: m.frameCount },
                  (_, f) =>
                    f > 0 && (
                      <div key={f} className="flex flex-col items-start gap-1">
                        <Sprite name={name} scale={big ? 1 : 4} frame={f} />
                        <span className="font-mono text-xs">frame {f}</span>
                      </div>
                    ),
                )}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
