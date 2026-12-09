"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { siteConfig } from "@/site.config";
import { Prize, Px, spriteSrc } from "@/components/pixel/Px";
import { TermsSheet } from "./TermsSheet";
import { useReducedMotion, useVisibleInterval, type SavedTicket } from "@/lib/hooks";
import { startWipe } from "@/lib/wipe";
import type { CapacitySnapshot } from "@/lib/server/state";

const pad = (n: number) => String(n).padStart(2, "0");
const noopSubscribe = () => () => {};

/** Landing (Overworld). State comes from the server; spots poll every 15s while visible. */
export function Landing({ initial }: { initial: CapacitySnapshot }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [snap, setSnap] = useState(initial);
  // this device's ticket (localStorage), read without a hydration mismatch
  const savedRaw = useSyncExternalStore(
    noopSubscribe,
    () => localStorage.getItem("mucraft:ticket"),
    () => null,
  );
  const saved = useMemo<SavedTicket | null>(() => {
    if (siteConfig.forceState === "already_in") return { token: "", num: 7, name: "Alex Rao" };
    try {
      const v = JSON.parse(savedRaw || "null");
      return v && typeof v.token === "string" ? v : null;
    } catch {
      return null;
    }
  }, [savedRaw]);
  const [showForm, setShowForm] = useState(false);
  const [terms, setTerms] = useState<false | "prize" | "all">(false);
  const { capacity, taken, state } = snap;
  const left = Math.max(0, capacity - taken);
  const night = state === "full" || state === "closed";
  const alreadyIn = !!saved && !showForm && !night;
  const canRegister = state === "open" || state === "almost_full";

  // ---- capacity polling (SPEC §6.2) + flash newly claimed segments (§9.2)
  const [flash, setFlash] = useState<number[]>([]);
  const lastAnnounce = useRef(0);
  const [announce, setAnnounce] = useState("");
  const poll = useCallback(async () => {
    try {
      const r = await fetch("/api/capacity", { cache: "no-store" });
      if (!r.ok) return;
      const next = (await r.json()) as CapacitySnapshot;
      setSnap((prev) => {
        if (next.taken > prev.taken) {
          setFlash(Array.from({ length: next.taken - prev.taken }, (_, i) => prev.taken + i));
          setTimeout(() => setFlash([]), 300);
          if (Date.now() - lastAnnounce.current > 60_000) {
            lastAnnounce.current = Date.now();
            setAnnounce(`${Math.max(0, next.capacity - next.taken)} spots left`);
          }
        }
        return next;
      });
    } catch {}
  }, []);
  useVisibleInterval(poll, siteConfig.capacityPollMs, state !== "closed");

  // ---- spots bar fills left → right on first view
  const [fillStep, setFillStep] = useState(0);
  useEffect(() => {
    if (reduced || fillStep >= taken) return;
    const id = setTimeout(() => setFillStep((f) => f + 1), 12);
    return () => clearTimeout(id);
  }, [fillStep, taken, reduced]);
  const filled = reduced ? taken : Math.min(fillStep, taken);

  // ---- Mu: idle frames at 2fps, hop every 5–8s; sleepy at night
  const [mu, setMu] = useState(0);
  const [hop, setHop] = useState(false);
  useEffect(() => {
    if (reduced || night) return;
    const tick = setInterval(() => !document.hidden && setMu((m) => (m === 0 ? 1 : 0)), 500);
    let hopT: ReturnType<typeof setTimeout>;
    const loop = () => {
      hopT = setTimeout(
        () => {
          if (!document.hidden) {
            setHop(true);
            setTimeout(() => setHop(false), 540);
          }
          loop();
        },
        5000 + Math.random() * 3000,
      );
    };
    loop();
    return () => {
      clearInterval(tick);
      clearTimeout(hopT);
    };
  }, [reduced, night]);
  const muFrame = night ? 4 : hop ? 2 : mu;

  // ---- sparkles + chest
  const [sf, setSf] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => !document.hidden && setSf((s) => s + 1), 220);
    return () => clearInterval(id);
  }, [reduced]);
  const [chest, setChest] = useState(0);
  const chestRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = chestRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (reduced) return setChest(2);
      setTimeout(() => setChest(1), 250);
      setTimeout(() => setChest(2), 600);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // ---- countdown (not_open)
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (state !== "not_open") return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [state]);
  useEffect(() => {
    if (state === "not_open" && snap.opensAt && now && now >= Date.parse(snap.opensAt)) router.refresh();
  }, [now, state, snap.opensAt, router]);
  let cd: [number, string][] = [];
  if (state === "not_open" && snap.opensAt && now) {
    let s = Math.max(0, Math.floor((Date.parse(snap.opensAt) - now) / 1000));
    const d = Math.floor(s / 86400);
    s %= 86400;
    const h = Math.floor(s / 3600);
    s %= 3600;
    cd = [
      [d, "days"],
      [h, "hrs"],
      [Math.floor(s / 60), "min"],
      [s % 60, "sec"],
    ];
  }

  const toForm = async () => {
    await startWipe();
    router.push("/join");
  };

  const headline = state === "full" ? "Server full." : state === "closed" ? "Registrations closed." : "Join the server.";

  return (
    <>
      <div className="sr" aria-live="polite">
        {announce}
      </div>
      <main data-state={state}>
        <section className="hero">
          <div className="stage" aria-hidden="true">
            <Px name="cloud" w={72} h={30} className="cloud" style={{ top: 20, animation: "drift 48s linear infinite -10s" }} />
            <Px name="cloud" w={48} h={20} className="cloud" style={{ top: 96, animation: "drift 70s linear infinite -42s", opacity: 0.9 }} />
            <Px name="cloud" w={96} h={40} className="cloud" style={{ top: 150, animation: "drift 34s linear infinite -4s" }} />
            <div className="island-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="px island" src={spriteSrc("island")} width={168} height={216} alt="" fetchPriority="high" />
              <Px name="mu" frame={muFrame} w={32} h={32} className={`mu-actor${hop && !reduced ? " hop" : ""}`} />
              {[
                [92, 92],
                [72, 116],
                [104, 124],
              ].map(([l, t], i) => {
                const f = (sf + i * 2) % 4;
                return <Px key={i} name="sparkle" frame={f} w={10} h={10} className="spark" style={{ left: l, top: t }} />;
              })}
            </div>
          </div>

          <h1 className={`h1${night ? " sr" : ""}`}>{headline}</h1>

          <div className="prize-badge" role="text" aria-label="₹10,000 cash prize" ref={chestRef}>
            <Px name="chest" frame={chest} w={48} h={48} />
            <Prize s={4} />
            <span className="cap" aria-hidden="true">
              CASH
              <br />
              PRIZE
            </span>
          </div>

          <p className="sub">
            <span>{siteConfig.eventName}</span> · <span>Date {siteConfig.eventDate}</span> · <span>Venue {siteConfig.eventVenue}</span>
          </p>

          <div className="spots">
            <div className="bar" role="img" aria-label={`${taken} of ${capacity} spots claimed`}>
              {Array.from({ length: capacity }, (_, i) => (
                <i key={i} className={(i < filled ? "on" : "") + (flash.includes(i) ? " flash" : "")} />
              ))}
            </div>
            <p className="spots-label">
              {state === "almost_full" ? (
                <>
                  Only <b>{left}</b> spot{left === 1 ? "" : "s"} left!
                </>
              ) : (
                <>
                  <b>
                    {taken} / {capacity}
                  </b>{" "}
                  spots claimed
                </>
              )}
            </p>
          </div>

          {!alreadyIn && canRegister && (
            <button className="btn" type="button" onClick={toForm}>
              Claim your spot
            </button>
          )}
          {state === "not_open" && (
            <div>
              <div className="countdown" role="timer" aria-label="Time until spots drop">
                {cd.map(([n, l]) => (
                  <div key={l}>
                    <b>{pad(n)}</b>
                    <small>{l}</small>
                  </div>
                ))}
              </div>
              <p style={{ fontWeight: 700, margin: "0 0 14px" }}>Spots drop soon. Follow us on Instagram for the drop.</p>
              <a className="btn alt long" href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer">
                Follow @{siteConfig.instagramHandle}
              </a>
            </div>
          )}
        </section>

        {night && (
          <section className="section">
            <div className="card px-box notice">
              <h2 className="h-display">{state === "full" ? "Server full." : "Registrations closed."}</h2>
              {state === "full" ? (
                <p>
                  All {capacity} spots are claimed. Follow <b>@{siteConfig.instagramHandle}</b> so you&apos;re first in line next time.
                </p>
              ) : (
                <p>Registrations are closed. See you at the event!</p>
              )}
              <div className="stack">
                {saved?.token && (
                  <Link className="btn" href={`/ticket/${saved.token}`}>
                    View my ticket
                  </Link>
                )}
                <Link className="btn alt long" href="/find">
                  Lost your ticket?
                </Link>
              </div>
            </div>
          </section>
        )}

        {alreadyIn && saved && (
          <section className="section">
            <div className="card px-box in-card">
              <h2 className="h-display">You&apos;re in!</h2>
              <div className="mini-ticket">
                <Px name="mu" frame={3} w={48} h={48} />
                <div>
                  <b>PLAYER #{pad(saved.num)}</b>
                  <span>{saved.name}</span> · playing for ₹10,000
                </div>
              </div>
              {saved.token ? (
                <Link className="btn" href={`/ticket/${saved.token}`}>
                  View ticket
                </Link>
              ) : (
                <span className="btn" aria-disabled="true">
                  View ticket
                </span>
              )}
              {canRegister && (
                <button className="link-btn" type="button" style={{ marginTop: 14 }} onClick={() => setShowForm(true)}>
                  Register someone else
                </button>
              )}
            </div>
          </section>
        )}

        {!night && (
          <section className="section">
            <div className="card px-box prize-card">
              <Px name="chest" frame={2} w={72} h={72} className="chest" />
              <h2 className="h-display">What&apos;s up for grabs</h2>
              <div className="big">
                <Prize s={6} />
              </div>
              <p>
                <b>Cash prize.</b> {siteConfig.prizeFormat}. Only {capacity} players get a shot.
              </p>
              <p>
                Paid as an <b>{siteConfig.prizePayout}</b> within 7 days of the event.
              </p>
              <button className="link-btn" type="button" onClick={() => setTerms("prize")}>
                Prize rules
              </button>
            </div>
          </section>
        )}
      </main>
      <TermsSheet open={!!terms} section={terms === "prize" ? "prize" : undefined} onClose={() => setTerms(false)} />
    </>
  );
}
