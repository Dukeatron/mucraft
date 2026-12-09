"use client";

import { useEffect, useRef, useState } from "react";
import { Px } from "@/components/pixel/Px";
import { toast } from "./Toast";
import { saveTicket, useReducedMotion } from "@/lib/hooks";

/**
 * Ticket page body (End). The ticket shown IS the PNG, so a long-press saves the
 * real 1080×1920 image (the only thing that works inside Instagram's browser).
 */
export function TicketView({ token, num, name }: { token: string; num: number; name: string }) {
  const reduced = useReducedMotion();
  const src = `/api/ticket/${token}/image?v=1`;
  const file = `mucraft-ticket-${String(num).padStart(2, "0")}.png`;
  const [loaded, setLoaded] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [ig, setIg] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const blob = useRef<Blob | null>(null);
  const saveBtn = useRef<HTMLButtonElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // deferred one tick: StrictMode's double effect must not consume the "new" flag twice
    const t = setTimeout(() => {
      setIg(/Instagram|FBAN|FBAV/i.test(navigator.userAgent));
      let isNew = false;
      try {
        isNew = sessionStorage.getItem("mucraft:new") === token;
        if (isNew) sessionStorage.removeItem("mucraft:new");
      } catch {}
      setFresh(isNew);
      // remember this device's ticket (also covers tickets recovered via /find)
      saveTicket({ token, num, name });
      if (img.current?.complete && img.current.naturalWidth) setLoaded(true);
    }, 0);
    return () => clearTimeout(t);
  }, [token, num, name]);

  // Prefetch the PNG as a File so navigator.share runs inside the tap (iOS needs that).
  useEffect(() => {
    if (!loaded) return;
    fetch(src)
      .then((r) => r.blob())
      .then((b) => {
        blob.current = b;
        const f = new File([b], file, { type: "image/png" });
        setCanShareFiles(!!navigator.canShare?.({ files: [f] }));
      })
      .catch(() => {});
  }, [loaded, src, file]);

  // Success reveal (SPEC §9.4 steps 3–6) once the PNG is on screen.
  useEffect(() => {
    if (!fresh || !loaded) return;
    toast(`Spot secured! You're player #${String(num).padStart(2, "0")}. Good luck for the ₹10,000!`, 5000);
    saveBtn.current?.focus({ preventScroll: true });
    if (reduced) return;
    const t1 = setTimeout(() => {
      confetti();
      document.querySelector(".phone")?.classList.add("shake");
      setTimeout(() => document.querySelector(".phone")?.classList.remove("shake"), 200);
    }, 260);
    return () => clearTimeout(t1);
  }, [fresh, loaded, num, reduced]);

  async function save() {
    const b = blob.current;
    if (b && canShareFiles) {
      try {
        await navigator.share({ files: [new File([b], file, { type: "image/png" })] });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = `/api/ticket/${token}/image?v=1&download=1`;
    a.download = file;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function story() {
    const b = blob.current;
    if (b && canShareFiles) {
      try {
        await navigator.share({ files: [new File([b], file, { type: "image/png" })], text: "I'm in! @mucraft.official" });
      } catch {}
      return;
    }
    toast("Save the ticket, then add it to your story from Photos.", 4500);
  }

  async function copy() {
    const url = `${location.origin}/ticket/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Ticket link copied.");
    } catch {
      toast("Couldn't copy. Long-press the address bar to copy the link.");
    }
  }

  return (
    <>
      {ig && (
        <div className="ig-banner on">
          <span>
            <b>Saving not working?</b> Tap <b>•••</b> → <b>Open in browser</b>.
          </span>
          <button type="button" onClick={() => setIg(false)} aria-label="Dismiss">
            <Px name="icon-close" w={24} h={24} />
          </button>
        </div>
      )}

      <div className="ticket-stage">
        <div className={`ticket-fx${fresh && loaded && !reduced ? " rise-in" : ""}`}>
          {!loaded && <div className="skeleton-ticket" aria-hidden="true" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={img}
            className="ticket-img"
            src={src}
            width={1080}
            height={1920}
            alt={`MuCraft entry ticket for ${name}, player number ${num} of 50`}
            onLoad={() => setLoaded(true)}
            style={loaded ? undefined : { position: "absolute", opacity: 0, inset: 0 }}
          />
        </div>
      </div>

      <div className={`t-actions${fresh && !loaded ? " pre" : fresh && !reduced ? " in" : ""}`}>
        <button ref={saveBtn} className="btn long" type="button" onClick={save}>
          <Px name="icon-download" w={24} h={24} />
          Save ticket to Photos
        </button>
        <p className="hint">
          Or press and hold the ticket → <b>Save to Photos</b> / <b>Download image</b>.
        </p>
        <div className="row">
          <button className="btn alt sm" type="button" onClick={story}>
            Share to story
          </button>
          <button className="btn alt sm" type="button" onClick={copy}>
            Copy link
          </button>
        </div>
        <p className="note">Show this at the entry. Bring your college ID.</p>
      </div>
    </>
  );
}

/** Pixel confetti: ~40 squares, gravity, 1.2s, snapped to a 4px grid. */
function confetti() {
  const cv = document.createElement("canvas");
  cv.className = "confetti";
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  cv.width = innerWidth;
  cv.height = innerHeight;
  const ctx = cv.getContext("2d")!;
  const cols = ["#8A3EE0", "#C58BFF", "#F4F1C6", "#FFC933", "#E9DCFF"];
  const ps = Array.from({ length: 40 }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const v = 6 + Math.random() * 9;
    return {
      x: innerWidth / 2,
      y: innerHeight * 0.45,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      s: 4 + Math.floor(Math.random() * 2) * 2,
      c: cols[Math.floor(Math.random() * cols.length)],
    };
  });
  const t0 = performance.now();
  const f = (t: number) => {
    const k = (t - t0) / 1200;
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (k >= 1) return cv.remove();
    ctx.globalAlpha = 1 - Math.max(0, k - 0.7) / 0.3;
    for (const p of ps) {
      p.vy += 0.45;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x / 4) * 4, Math.round(p.y / 4) * 4, p.s, p.s);
    }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
