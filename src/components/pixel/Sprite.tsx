"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { sprites, type SpriteMeta, type SpriteName } from "@/generated/sprites";

export interface SpriteProps {
  name: SpriteName;
  /** Integer multiple only — fractional scaling would blur pixels (SPEC §4.3). */
  scale?: number;
  /** Fixed frame index (ignored while animating). */
  frame?: number;
  /** Named frame range from the sprite's `states` (e.g. mu: "idle" | "hop"). */
  state?: string;
  /** Animate with step timing at the sprite's own fps. Off under reduced motion. */
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Decorative by default; provide a label to expose to assistive tech. */
  label?: string;
}

/**
 * Inline-SVG pixel sprite. Whole-number scale, crisp edges, step-timed frames.
 * Large sprites (island) fall back to <img src="/sprites/name.svg">.
 */
export function Sprite({
  name,
  scale = 4,
  frame = 0,
  state,
  animate = false,
  className,
  style,
  label,
}: SpriteProps) {
  const meta: SpriteMeta = sprites[name];
  const s = Math.max(1, Math.round(scale));
  const reduce = useReducedMotion();
  const range: readonly number[] = (state && meta.states?.[state]) || [
    Math.min(frame, meta.frameCount - 1),
  ];
  const [tick, setTick] = useState(0);
  const canAnimate = animate && !reduce && range.length > 1 && meta.fps > 0;

  useEffect(() => {
    if (!canAnimate) return;
    // Pause while the tab is hidden.
    const id = window.setInterval(
      () => {
        if (!document.hidden) setTick((t) => t + 1);
      },
      1000 / (meta.fps || 2),
    );
    return () => window.clearInterval(id);
  }, [canAnimate, meta.fps]);

  const idx = range[canAnimate ? tick % range.length : 0];
  const w = meta.w * s;
  const h = meta.h * s;
  const common = {
    width: w,
    height: h,
    className,
    style: { imageRendering: "pixelated" as const, flexShrink: 0, ...style },
    ...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true }),
  };

  if (!meta.frames) {
    const src =
      idx === 0 ? `/sprites/${name}@1x.png` : `/sprites/${name}-f${idx}@1x.png`;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={label ?? ""} {...common} draggable={false} />;
  }

  const runs = meta.frames[idx];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${meta.w} ${meta.h}`}
      shapeRendering="crispEdges"
      {...common}
    >
      {runs.map(([x, y, n, fill], i) => (
        <rect key={i} x={x} y={y} width={n} height={1} fill={fill} />
      ))}
    </svg>
  );
}
