"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { COUNTRY_CODES, emailError, mcError, nameError, phoneError, type FieldErrors } from "@/lib/schema";
import { Px, spriteSrc } from "@/components/pixel/Px";
import { TermsSheet } from "./TermsSheet";
import { Turnstile, type TurnstileHandle } from "./Turnstile";
import { toast } from "./Toast";
import { saveTicket, sleep, useReducedMotion } from "@/lib/hooks";

type Field = "name" | "phone" | "email" | "mcUsername";
const HINT: Partial<Record<Field, string>> = { phone: "We'll add you to the event WhatsApp group." };
const ORDER: (Field | "acceptTerms")[] = ["name", "phone", "email", "mcUsername", "acceptTerms"];
const INPUT_ID: Record<Field | "acceptTerms", string> = { name: "name", phone: "phone-n", email: "email", mcUsername: "mc", acceptTerms: "terms" };
const BLOCKS = ["obsidian", "end-stone", "obsidian", "end-stone", "mu-ore", "end-stone", "obsidian", "end-stone", "obsidian"];

export function JoinForm({ allowedDomains }: { allowedDomains: string[] }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [v, setV] = useState({ name: "", countryCode: "+91" as (typeof COUNTRY_CODES)[number], phone: "", email: "", mcUsername: "", website: "" });
  const [terms, setTerms] = useState(false);
  const [errs, setErrs] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [shake, setShake] = useState<Partial<Record<string, boolean>>>({});
  // Shake by toggling a class (never by remounting, which would steal focus).
  const doShake = (keys: string[]) => {
    if (reduced || !keys.length) return;
    setShake(Object.fromEntries(keys.map((k) => [k, true])));
    setTimeout(() => setShake({}), 260);
  };
  const [dupe, setDupe] = useState<null | "email" | "phone">(null);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadFrame, setLoadFrame] = useState(0);
  const [formError, setFormError] = useState("");
  const [seq, setSeq] = useState<null | { drop: boolean; flash: boolean }>(null);
  const [live, setLive] = useState("");
  const turnstile = useRef<TurnstileHandle>(null);
  const skip = useRef(false);

  const check = useCallback(
    (k: Field, val = v): string | undefined => {
      if (k === "name") return nameError(val.name);
      if (k === "phone") return phoneError(val.countryCode, val.phone);
      if (k === "email") return emailError(val.email, allowedDomains);
      return mcError(val.mcUsername);
    },
    [v, allowedDomains],
  );

  const set = (k: keyof typeof v, value: string) => {
    const next = { ...v, [k]: value };
    setV(next);
    if (k === "email" || k === "phone") setDupe(null);
    const f = (k === "countryCode" ? "phone" : k) as Field;
    if (touched[f]) setErrs((e) => ({ ...e, [f]: check(f, next) }));
  };
  const blur = (k: Field) => {
    setTouched((t) => ({ ...t, [k]: true }));
    const e = check(k);
    setErrs((x) => ({ ...x, [k]: e }));
    if (e) doShake([k]);
  };

  // "Claim your spot" lands here: focus the first field (SPEC §6.2)
  useEffect(() => {
    document.getElementById("name")?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => setLoadFrame((f) => (f + 1) % 3), 160);
    return () => clearInterval(id);
  }, [busy]);

  const focusFirst = (e: FieldErrors) => {
    const first = ORDER.find((k) => e[k]);
    if (first) document.getElementById(INPUT_ID[first])?.focus();
  };

  async function success(token: string, ticketNumber: number) {
    saveTicket({ token, num: ticketNumber, name: v.name.trim().replace(/\s+/g, " ") });
    try {
      sessionStorage.setItem("mucraft:new", token);
    } catch {}
    setLive(`Registration complete. Your ticket number is ${ticketNumber}`);
    if (!reduced) {
      skip.current = false;
      const wait = async (ms: number) => {
        if (!skip.current) await sleep(ms);
      };
      setSeq({ drop: false, flash: false });
      await wait(150);
      setSeq({ drop: true, flash: false });
      await wait(650);
      setSeq({ drop: true, flash: true });
      await sleep(90);
    }
    router.push(`/ticket/${token}`);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setFormError("");
    const all: FieldErrors = {};
    (["name", "phone", "email", "mcUsername"] as Field[]).forEach((k) => {
      const x = check(k);
      if (x) all[k] = x;
    });
    if (!terms) all.acceptTerms = "Tick the box to agree to the Terms & Conditions.";
    setTouched({ name: true, phone: true, email: true, mcUsername: true });
    setErrs(all);
    if (Object.keys(all).length) {
      setLive("Please fix the highlighted fields.");
      doShake(Object.keys(all));
      focusFirst(all);
      return;
    }

    setBusy(true);
    let res: Response;
    try {
      const turnstileToken = (await turnstile.current?.getToken()) ?? "";
      res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, acceptTerms: terms, turnstileToken }),
      });
    } catch {
      setBusy(false);
      setFormError("Couldn't reach the server. Check your connection and try again.");
      return;
    }
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      ticketNumber?: number;
      code?: string;
      field?: "email" | "phone";
      fieldErrors?: FieldErrors;
    };
    setBusy(false);

    if (res.status === 201 && data.token) return success(data.token, data.ticketNumber ?? 0);
    turnstile.current?.reset();
    if (res.status === 422 && data.fieldErrors) {
      setErrs(data.fieldErrors);
      focusFirst(data.fieldErrors);
      setLive("Please fix the highlighted fields.");
      return;
    }
    if (data.code === "DUPLICATE") {
      setDupe(data.field ?? "email");
      document.getElementById(data.field === "phone" ? "phone-n" : "email")?.focus();
      return;
    }
    if (data.code === "FULL") {
      toast("So close! The last spot was just taken.", 5000);
      router.replace("/");
      router.refresh();
      return;
    }
    if (data.code === "NOT_OPEN" || data.code === "CLOSED") {
      router.replace("/");
      router.refresh();
      return;
    }
    if (data.code === "BOT") return setFormError("Couldn't verify you're human. Try again.");
    if (res.status === 429) return setFormError("Too many tries. Wait a minute and respawn.");
    setFormError(`Something broke on our side. Your spot wasn't taken. Try again. (ref ${res.status}${data.code ? ` ${data.code}` : ""})`);
  }

  const field = (k: Field) => ({
    className: `field${errs[k] ? " err" : ""}${touched[k] && !errs[k] && (k === "mcUsername" ? v.mcUsername : v[k]).trim() ? " ok" : ""}${shake[k] ? " shake" : ""}`,
  });
  const msg = (k: Field, id: string) => {
    const dupeHere = dupe && ((dupe === "email" && k === "email") || (dupe === "phone" && k === "phone"));
    if (dupeHere)
      return (
        <p className="msg e" id={id}>
          This {dupe === "email" ? "email" : "number"} is already registered. <Link href="/find">Find my ticket</Link>
        </p>
      );
    return (
      <p className={`msg${errs[k] ? " e" : HINT[k] ? " h" : ""}`} id={id}>
        {errs[k] || HINT[k] || ""}
      </p>
    );
  };

  return (
    <>
      <div className="sr" aria-live="polite">
        {live}
      </div>
      <form className={`card px-box form-card${seq ? " form-out" : ""}`} onSubmit={submit} noValidate autoComplete="on">
        <div {...field("name")}>
          <label htmlFor="name">Your name</label>
          <input
            className="slot"
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            aria-describedby="name-m"
            aria-invalid={!!errs.name}
            value={v.name}
            onChange={(e) => set("name", e.target.value)}
            onBlur={() => blur("name")}
            maxLength={80}
          />
          <Px name="tick" w={16} h={16} className="tickmark" />
          {msg("name", "name-m")}
        </div>

        <div {...field("phone")}>
          <label htmlFor="phone-n">WhatsApp number</label>
          <div className="phone-row">
            <select className="slot" id="cc" aria-label="Country code" value={v.countryCode} onChange={(e) => set("countryCode", e.target.value)}>
              {COUNTRY_CODES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              className="slot"
              id="phone-n"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete={v.countryCode === "Other" ? "tel" : "tel-national"}
              enterKeyHint="next"
              aria-describedby="phone-m"
              aria-invalid={!!errs.phone || dupe === "phone"}
              value={v.phone}
              onChange={(e) => set("phone", e.target.value)}
              onBlur={() => blur("phone")}
              maxLength={20}
              placeholder={v.countryCode === "Other" ? "+61 412 345 678" : undefined}
            />
          </div>
          <Px name="tick" w={16} h={16} className="tickmark" />
          {msg("phone", "phone-m")}
        </div>

        <div {...field("email")}>
          <label htmlFor="email">College email</label>
          <input
            className="slot"
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="next"
            aria-describedby="email-m"
            aria-invalid={!!errs.email || dupe === "email"}
            value={v.email}
            onChange={(e) => set("email", e.target.value)}
            onBlur={() => blur("email")}
            maxLength={254}
          />
          <Px name="tick" w={16} h={16} className="tickmark" />
          {msg("email", "email-m")}
        </div>

        <div {...field("mcUsername")}>
          <label htmlFor="mc">
            Minecraft Java username <span className="opt">(optional)</span>
          </label>
          <input
            className="slot"
            id="mc"
            name="mc"
            type="text"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            aria-describedby="mc-m"
            aria-invalid={!!errs.mcUsername}
            value={v.mcUsername}
            onChange={(e) => set("mcUsername", e.target.value)}
            onBlur={() => blur("mcUsername")}
            maxLength={16}
          />
          <Px name="tick" w={16} h={16} className="tickmark" />
          {msg("mcUsername", "mc-m")}
        </div>

        {/* honeypot: invisible to people, tempting to bots */}
        <div style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }} aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
        </div>

        <div className={`terms-row${errs.acceptTerms ? " err" : ""}`}>
          <label className="cb" htmlFor="terms">
            <input
              type="checkbox"
              id="terms"
              checked={terms}
              aria-describedby="terms-m"
              aria-invalid={!!errs.acceptTerms}
              onChange={(e) => {
                setTerms(e.target.checked);
                setErrs((x) => ({ ...x, acceptTerms: undefined }));
              }}
            />
            <i aria-hidden="true" />
          </label>
          <div className="t">
            <label htmlFor="terms" style={{ display: "inline", fontWeight: 400, margin: 0 }}>
              I&apos;ve read and agree to the
            </label>{" "}
            <button type="button" className="link-btn" style={{ minHeight: 44, padding: "0 0 0 2px" }} onClick={() => setSheet(true)}>
              Terms &amp; Conditions
            </button>
            <p className="msg e" id="terms-m" style={{ margin: 0 }}>
              {errs.acceptTerms ?? ""}
            </p>
          </div>
        </div>

        <Turnstile ref={turnstile} />

        {formError && (
          <p className="msg e" role="alert" style={{ marginBottom: 12 }}>
            {formError}
          </p>
        )}

        <div className="submit-wrap">
          <button className={`btn${busy ? " loading" : ""}`} type="submit" disabled={busy}>
            <span className="txt">Spawn in →</span>
            <Px name="loading" frame={loadFrame} w={42} h={12} className="load" />
            {busy && <span className="sr">Claiming your spot…</span>}
          </button>
        </div>
      </form>

      <TermsSheet
        open={sheet}
        onClose={() => setSheet(false)}
        onAgree={() => {
          setTerms(true);
          setErrs((x) => ({ ...x, acceptTerms: undefined }));
          setSheet(false);
        }}
      />

      {seq && (
        <div className="seq on" aria-hidden="true" onClick={() => (skip.current = true)}>
          <div className="grid3">
            {BLOCKS.map((b, i) => (
              <div className="s" key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={`px${seq.drop ? " drop" : ""}`} src={spriteSrc(b)} width={48} height={48} alt="" style={{ animationDelay: `${i * 60}ms` }} />
              </div>
            ))}
          </div>
          <div className="seq-label">Crafting your ticket…</div>
        </div>
      )}
      <div className={`flash${seq?.flash ? " on" : ""}`} />
    </>
  );
}
