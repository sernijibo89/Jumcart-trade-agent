"use client";
import { useEffect, useState } from "react";

interface Msg { id: string; subject: string; body: string; read_at: string | null; created_at: string; }

export default function InboxCard() {
  const [messages, setMessages] = useState<Msg[]>([]);
  useEffect(() => {
    fetch("/api/me/inbox", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setMessages(d.messages ?? []))
      .catch(() => {});
  }, []);
  if (messages.length === 0) return null;
  const unread = messages.filter((m) => !m.read_at).length;
  return (
    <section className="mt-8 rounded-2xl border border-gold-300 bg-gold-100/50 p-6 shadow-card">
      <h2 className="font-display text-xl font-bold text-navy-900">
        Inbox{unread > 0 ? ` — ${unread} new` : ""}
      </h2>
      <ul className="mt-4 space-y-3">
        {messages.map((m) => (
          <li key={m.id} className="rounded-xl bg-white px-4 py-3">
            <button type="button" className="w-full text-left"
              onClick={() => {
                fetch("/api/me/inbox", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.id }) }).catch(() => {});
                setMessages((prev) => prev.map((x) => x.id === m.id ? { ...x, read_at: new Date().toISOString() } : x));
              }}>
              <span className="block font-bold text-navy-900">{m.subject}{!m.read_at ? " •" : ""}</span>
              <span className="mt-1 block text-sm leading-relaxed text-slate-700">{m.body}</span>
              <span className="mt-1 block text-xs text-slate-400">{new Date(m.created_at).toLocaleString("en-GB")}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
