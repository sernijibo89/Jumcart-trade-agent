"use client";
import { useEffect, useState } from "react";

export default function MessageUser() {
  const [users, setUsers] = useState<string[]>([]);
  const [to, setTo] = useState("all");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/admin/users", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setUsers((d.users ?? []).map((u: { email: string }) => u.email)))
      .catch(() => {});
  }, []);
  async function send() {
    setBusy(true); setNote("");
    try {
      const res = await fetch("/api/admin/message", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: to, subject, body }),
      });
      const d = (await res.json()) as { ok?: boolean; sent?: number; error?: string };
      if (!res.ok || !d.ok) { setNote(d.error ?? "Could not send."); return; }
      setNote(`Sent to ${d.sent} inbox${d.sent === 1 ? "" : "es"}.`);
      setSubject(""); setBody("");
    } catch { setNote("Check your connection and try again."); }
    finally { setBusy(false); }
  }
  const inputCls = "mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-navy-900 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-200";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
      <h3 className="font-display text-xl font-bold text-navy-900">Message a user</h3>
      <p className="mt-1 text-sm text-slate-600">Goes straight into their dashboard inbox.</p>
      <label className="mt-4 block text-sm font-bold text-navy-900">To</label>
      <select value={to} onChange={(e) => setTo(e.target.value)} className={inputCls}>
        <option value="all">All users</option>
        {users.map((u) => <option key={u} value={u}>{u}</option>)}
      </select>
      <label className="mt-4 block text-sm font-bold text-navy-900">Subject</label>
      <input value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls} placeholder="Your checks are waiting" />
      <label className="mt-4 block text-sm font-bold text-navy-900">Message</label>
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} className={inputCls} placeholder="Write in plain words…" />
      {note && <p className="mt-3 text-sm font-semibold text-emerald-700">{note}</p>}
      <button type="button" onClick={send} disabled={busy}
        className="mt-5 rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 transition hover:bg-gold-400 disabled:opacity-60">
        {busy ? "Sending…" : "Send to inbox"}
      </button>
    </div>
  );
}
