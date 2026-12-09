"use client";

import { useState } from "react";

const fmt = (d: string | null) => (d ? new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "");

/** Door check-in for the verification page (admin session only). */
export function CheckIn({ id, initial }: { id: string; initial: string | null }) {
  const [at, setAt] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go(on: boolean) {
    setBusy(true);
    setErr("");
    const r = await fetch(`/api/admin/registrations/${id}/checkin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ on }),
    }).catch(() => null);
    const d = r?.ok ? ((await r.json()) as { checkedInAt: string | null }) : null;
    if (d) setAt(d.checkedInAt);
    else setErr("Couldn't update. Check your connection.");
    setBusy(false);
  }
  return (
    <div className="stack" style={{ display: "grid", gap: 14, marginTop: 18 }}>
      {at ? (
        <>
          <p className="note-ok">Checked in at {fmt(at)} IST</p>
          <button className="btn alt sm" type="button" disabled={busy} onClick={() => go(false)}>
            Undo check-in
          </button>
        </>
      ) : (
        <button className="btn" type="button" disabled={busy} onClick={() => go(true)}>
          Check in
        </button>
      )}
      {err && (
        <p className="msg e" role="alert">
          {err}
        </p>
      )}
    </div>
  );
}
