"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { COUNTRY_CODES, phoneError } from "@/lib/schema";

export function FindForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [cc, setCc] = useState<(typeof COUNTRY_CODES)[number]>("+91");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? "Enter the email you registered with." : phoneError(cc, phone);
    if (bad) return setErr(bad);
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, countryCode: cc }),
      });
      const d = (await r.json().catch(() => ({}))) as { token?: string };
      if (r.ok && d.token) return router.push(`/ticket/${d.token}`);
      setErr(r.status === 429 ? "Too many tries. Wait a minute and respawn." : "We couldn't find a ticket with those details.");
    } catch {
      setErr("Couldn't reach the server. Try again.");
    }
    setBusy(false);
  }

  return (
    <form className="card px-box" onSubmit={submit} noValidate>
      <p style={{ marginTop: 0 }}>Enter the college email and WhatsApp number you registered with.</p>
      <div className="field">
        <label htmlFor="fe">College email</label>
        <input
          className="slot"
          id="fe"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          enterKeyHint="next"
        />
      </div>
      <div className="field">
        <label htmlFor="fp">WhatsApp number</label>
        <div className="phone-row">
          <select className="slot" aria-label="Country code" value={cc} onChange={(e) => setCc(e.target.value as typeof cc)}>
            {COUNTRY_CODES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            className="slot"
            id="fp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            enterKeyHint="go"
          />
        </div>
      </div>
      <p className="msg e" role="alert" style={{ margin: "0 0 14px" }}>
        {err}
      </p>
      <button className={`btn${busy ? " loading" : ""}`} type="submit" disabled={busy}>
        Find my ticket
      </button>
    </form>
  );
}
