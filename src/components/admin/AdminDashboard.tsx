"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { siteConfig } from "@/site.config";

export interface Row {
  id: string;
  num: number;
  /** One of the hidden first-10 buffer tickets. */
  buffer: boolean;
  code: string;
  token: string;
  name: string;
  phone: string;
  email: string;
  mc: string | null;
  status: "active" | "cancelled";
  createdAt: string;
  checkedInAt: string | null;
  sharedIp: number;
}

const ist = (d: string) =>
  new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/** Organizer dashboard (SPEC §6.7). Usable on a phone at the door. */
export function AdminDashboard({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [confirm, setConfirm] = useState<Row | null>(null);
  const [msg, setMsg] = useState("");
  const [reset, setReset] = useState(false);
  const [resetWord, setResetWord] = useState("");
  const [resetting, setResetting] = useState(false);
  // re-sync after router.refresh() hands us fresh server rows
  const [prevInitial, setPrevInitial] = useState(initial);
  if (prevInitial !== initial) {
    setPrevInitial(initial);
    setRows(initial);
  }

  const active = rows.filter((r) => r.status === "active");
  const counts = { buffer: active.filter((r) => r.buffer).length, claimed: active.filter((r) => !r.buffer).length, checked: active.filter((r) => r.checkedInAt).length, cancelled: rows.length - active.length };
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => [String(r.num), r.code, r.name, r.phone, r.email, r.mc ?? ""].some((x) => x.toLowerCase().includes(s)));
  }, [rows, q]);

  async function post(url: string, body?: unknown) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) }).catch(() => null);
    if (r?.status === 401) router.replace("/admin/login");
    return r?.ok ? r.json() : null;
  }
  async function checkIn(r: Row, on: boolean) {
    const d = (await post(`/api/admin/registrations/${r.id}/checkin`, { on })) as { checkedInAt: string | null } | null;
    if (d) setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, checkedInAt: d.checkedInAt } : x)));
    else setMsg("Couldn't update check-in.");
  }
  async function cancel(r: Row) {
    setConfirm(null);
    if (await post(`/api/admin/registrations/${r.id}/cancel`)) {
      setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, status: "cancelled" } : x)));
      setMsg(`Cancelled #${r.num}. The spot is free again.`);
    } else setMsg("Couldn't cancel.");
  }
  async function copyNumbers() {
    const text = active.map((r) => r.phone).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setMsg(`Copied ${active.length} WhatsApp numbers.`);
    } catch {
      setMsg("Copy failed: your browser blocked clipboard access.");
    }
  }
  async function wipe() {
    setResetting(true);
    const d = (await post("/api/admin/reset", { confirm: resetWord })) as { deleted: number } | null;
    setResetting(false);
    setReset(false);
    setResetWord("");
    if (d) {
      setRows([]);
      setMsg(`Reset done: ${d.deleted} registrations deleted. Numbering starts again at #1.`);
      router.refresh();
    } else setMsg("Reset failed. Nothing was deleted.");
  }
  async function logout() {
    await post("/api/admin/logout");
    router.replace("/admin/login");
  }

  return (
    <div className="admin">
      <header className="admin-top">
        <h1>MuCraft admin</h1>
        <button className="link-btn" type="button" onClick={logout}>
          Log out
        </button>
      </header>
      <div className="admin-stats">
        <div>
          <b>{counts.claimed}</b>/{siteConfig.capacity} claimed
        </div>
        <div>
          <b>{counts.buffer}</b>/{siteConfig.bufferSpots} buffer
        </div>
        <div>
          <b>{counts.checked}</b> checked in
        </div>
        <div>
          <b>{counts.cancelled}</b> cancelled
        </div>
      </div>
      <div className="admin-actions">
        <a className="btn sm" href="/api/admin/export.csv">
          Export CSV
        </a>
        <button className="btn alt sm" type="button" onClick={copyNumbers}>
          Copy WhatsApp numbers
        </button>
        <button className="btn alt sm" type="button" onClick={() => router.refresh()}>
          Refresh
        </button>
        <button className="btn sm danger" type="button" onClick={() => setReset(true)}>
          Reset database
        </button>
      </div>
      <label className="sr" htmlFor="q">
        Search
      </label>
      <input
        id="q"
        className="slot admin-search"
        type="search"
        placeholder="Search number, code, name, phone, email"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <p className="admin-msg" role="status">
        {msg}
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>IGN</th>
              <th>Created</th>
              <th>Status</th>
              <th>Check-in</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className={r.status === "cancelled" ? "off" : ""}>
                <td>
                  <Link href={`/v/${r.token}`}>{String(r.num).padStart(2, "0")}</Link>
                  {r.buffer && <div className="flag">buffer</div>}
                  <div className="code">{r.code}</div>
                </td>
                <td>
                  {r.name}
                  {r.sharedIp > 0 && (
                    <span className="flag" title="Shares an IP with other registrations: review">
                      {" "}
                      IP×{r.sharedIp + 1}
                    </span>
                  )}
                </td>
                <td>{r.phone}</td>
                <td>{r.email}</td>
                <td>{r.mc ?? "—"}</td>
                <td>{ist(r.createdAt)}</td>
                <td>{r.status}</td>
                <td>
                  {r.status === "active" &&
                    (r.checkedInAt ? (
                      <button className="mini" type="button" onClick={() => checkIn(r, false)}>
                        ✓ {ist(r.checkedInAt)} · undo
                      </button>
                    ) : (
                      <button className="mini go" type="button" onClick={() => checkIn(r, true)}>
                        Check in
                      </button>
                    ))}
                </td>
                <td>
                  {r.status === "active" && (
                    <button className="mini danger" type="button" onClick={() => setConfirm(r)}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {reset && (
        <div className="admin-confirm" role="alertdialog" aria-modal="true" aria-labelledby="rs-t">
          <form
            className="card px-box"
            onSubmit={(e) => {
              e.preventDefault();
              if (resetWord === "RESET" && !resetting) wipe();
            }}
          >
            <h2 id="rs-t" className="h-display">
              Wipe everything?
            </h2>
            <p>
              This permanently deletes all {rows.length} registrations (active and cancelled), check-ins and rate limits. Every ticket stops working and
              numbering restarts at #1. Export the CSV first if you need a copy. This can&apos;t be undone.
            </p>
            <label htmlFor="rs-word">
              Type <b>RESET</b> to confirm
            </label>
            <input
              id="rs-word"
              className="slot admin-search"
              autoComplete="off"
              autoCapitalize="characters"
              value={resetWord}
              onChange={(e) => setResetWord(e.target.value)}
              autoFocus
            />
            <div className="row2">
              <button
                className="btn alt sm"
                type="button"
                onClick={() => {
                  setReset(false);
                  setResetWord("");
                }}
              >
                Keep data
              </button>
              <button className="btn sm danger" type="submit" disabled={resetWord !== "RESET" || resetting}>
                {resetting ? "Wiping…" : "Wipe database"}
              </button>
            </div>
          </form>
        </div>
      )}

      {confirm && (
        <div className="admin-confirm" role="alertdialog" aria-modal="true" aria-labelledby="cf-t">
          <div className="card px-box">
            <h2 id="cf-t" className="h-display">
              Cancel #{String(confirm.num).padStart(2, "0")}?
            </h2>
            <p>
              {confirm.name}&apos;s registration will be cancelled and spot #{confirm.num} goes to the next person who signs up. This can&apos;t be undone (they
              would have to register again).
            </p>
            <div className="row2">
              <button className="btn alt sm" type="button" onClick={() => setConfirm(null)} autoFocus>
                Keep it
              </button>
              <button className="btn sm danger" type="button" onClick={() => cancel(confirm)}>
                Cancel registration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
