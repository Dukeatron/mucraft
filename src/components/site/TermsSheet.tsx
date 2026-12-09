"use client";

import { useEffect, useRef } from "react";
import { Px } from "@/components/pixel/Px";
import { TermsContent } from "./TermsContent";

/** Bottom-sheet T&C (SPEC §6.3) with a sticky "I agree". Esc / scrim close; focus is trapped. */
export function TermsSheet({ open, section, onClose, onAgree }: { open: boolean; section?: "prize" | "privacy"; onClose: () => void; onAgree?: () => void }) {
  const sheet = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    last.current = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      sheet.current?.focus();
      const target = section === "prize" ? "#terms-10" : section === "privacy" ? "#privacy" : null;
      if (target) body.current?.querySelector(target)?.scrollIntoView({ block: "start" });
      else if (body.current) body.current.scrollTop = 0;
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && sheet.current) {
        const f = [...sheet.current.querySelectorAll<HTMLElement>("button, a[href]")].filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    addEventListener("keydown", onKey);
    const lastEl = last.current;
    return () => {
      clearTimeout(t);
      removeEventListener("keydown", onKey);
      lastEl?.focus?.({ preventScroll: true });
    };
  }, [open, section, onClose]);

  return (
    <>
      <div className={`scrim${open ? " open" : ""}`} onClick={onClose} />
      <div ref={sheet} className={`sheet${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-labelledby="sheet-t" tabIndex={-1} inert={!open}>
        <div className="grab" aria-hidden="true" />
        <header>
          <h2 className="h-display" id="sheet-t">
            Terms &amp; Conditions
          </h2>
          <button className="x-btn" type="button" onClick={onClose} aria-label="Close">
            <Px name="icon-close" w={24} h={24} />
          </button>
        </header>
        <div className="body" ref={body}>
          <TermsContent highlightPrize={section === "prize"} />
        </div>
        <footer>
          <button className="btn" type="button" onClick={onAgree ?? onClose}>
            {onAgree ? "I agree" : "Close"}
          </button>
        </footer>
      </div>
    </>
  );
}
