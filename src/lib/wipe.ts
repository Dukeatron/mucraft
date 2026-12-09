"use client";

/**
 * Portal-swirl page transition. startWipe() closes the swirl over the screen;
 * the destination page's <WipeEnd/> opens it again once it has mounted.
 */
let failsafe: ReturnType<typeof setTimeout> | undefined;

const el = () => document.getElementById("wipe");
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startWipe(): Promise<void> {
  const w = el();
  if (!w || reduced()) return Promise.resolve();
  w.className = "wipe in";
  clearTimeout(failsafe);
  failsafe = setTimeout(endWipe, 2500);
  return new Promise((r) => setTimeout(r, 300));
}

export function endWipe() {
  const w = el();
  if (!w || !w.classList.contains("in")) return;
  clearTimeout(failsafe);
  w.className = "wipe out";
  setTimeout(() => {
    if (w.classList.contains("out")) w.className = "wipe";
  }, 320);
}
