"use client";
import { useEffect, useState } from "react";

export function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return r;
}

/** setInterval that pauses while the tab is hidden. */
export function useVisibleInterval(fn: () => void, ms: number, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => {
      if (!document.hidden) fn();
    }, ms);
    return () => clearInterval(id);
  }, [fn, ms, enabled]);
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export interface SavedTicket {
  token: string;
  num: number;
  name: string;
}
const KEY = "mucraft:ticket";
export function readSavedTicket(): SavedTicket | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && typeof v.token === "string" ? v : null;
  } catch {
    return null;
  }
}
export function saveTicket(t: SavedTicket) {
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch {}
}
