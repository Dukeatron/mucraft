"use client";
import { useEffect, useRef, useState } from "react";
import { Px } from "@/components/pixel/Px";

const EVT = "mucraft:toast";

export function toast(message: string, ms = 4000) {
  dispatchEvent(new CustomEvent(EVT, { detail: { message, ms } }));
}

/** Pixel toast that slides in from the top (role=status, so it is announced). */
export function Toaster() {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const on = (e: Event) => {
      const { message, ms } = (e as CustomEvent<{ message: string; ms: number }>).detail;
      setMsg(message);
      setShow(true);
      clearTimeout(t.current);
      t.current = setTimeout(() => setShow(false), ms);
    };
    addEventListener(EVT, on);
    return () => removeEventListener(EVT, on);
  }, []);
  return (
    <div className={`toast${show ? " show" : ""}`} role="status">
      <Px name="icon-heart" w={24} h={24} />
      <span>{msg}</span>
    </div>
  );
}
