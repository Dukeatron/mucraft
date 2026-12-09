"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    }).catch(() => null);
    setBusy(false);
    if (r?.ok) return router.replace("/admin");
    setErr(r?.status === 429 ? "Too many attempts. Wait a few minutes." : "Wrong password.");
  }
  return (
    <form className="card px-box" onSubmit={submit}>
      <div className="field">
        <label htmlFor="pw">Password</label>
        <input className="slot" id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
      </div>
      <p className="msg e" role="alert" style={{ margin: "0 0 14px" }}>
        {err}
      </p>
      <button className="btn" type="submit" disabled={busy}>
        Log in
      </button>
    </form>
  );
}
