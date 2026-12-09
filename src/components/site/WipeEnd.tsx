"use client";
import { useEffect } from "react";
import { endWipe } from "@/lib/wipe";

export function WipeEnd() {
  useEffect(() => {
    endWipe();
  }, []);
  return null;
}
