import type { CSSProperties } from "react";

/**
 * Pixel sprite as a plain <img> of the 1x PNG, scaled with nearest-neighbour.
 * Cheap for the client bundle (the inline <Sprite> manifest is ~70KB): use this on pages.
 */
export function Px({
  name,
  frame = 0,
  w,
  h,
  className = "",
  style,
  id,
  label,
}: {
  name: string;
  frame?: number;
  w: number;
  h: number;
  className?: string;
  style?: CSSProperties;
  id?: string;
  label?: string;
}) {
  const src = `/sprites/${name}${frame ? `-f${frame}` : ""}@1x.png`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      id={id}
      className={`px ${className}`}
      src={src}
      width={w}
      height={h}
      style={style}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      draggable={false}
    />
  );
}

export const spriteSrc = (name: string, frame = 0) => `/sprites/${name}${frame ? `-f${frame}` : ""}@1x.png`;

/** The ₹ glyph drawn from the 5×5 sprite (the pixel font has no U+20B9). Size = 5px × s. */
export function Rupee({ s = 4 }: { s?: number }) {
  return <span className="rupee" aria-hidden="true" style={{ ["--s" as string]: s }} />;
}

/** "₹10,000" with the sprite rupee; the accessible name is the plain text. */
export function Prize({ s = 4, amount = "10,000" }: { s?: number; amount?: string }) {
  return (
    <span className="amount" role="text" aria-label={`₹${amount}`}>
      <Rupee s={s} />
      <span aria-hidden="true">{amount}</span>
    </span>
  );
}
