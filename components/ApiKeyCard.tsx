"use client";
import { useEffect, useState } from "react";

// My API key — one key per account, tied to my plan and checks.
export default function ApiKeyCard() {
  const [prefix, setPrefix] = useState<string | null>(null);
  const [freshKey, setFreshKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setPrefix(d.apiKeyPrefix ?? null))
      .catch(() => {});
  }, []);

  async function create() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/me/key", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; key?: string; error?: string };
      if (!res.ok || !data.key) { setError(data.error ?? "Could not create key."); return; }
      setFreshKey(data.key);
      setPrefix(data.key.slice(0, 12));
    } catch { setError("Check your connection and try again."); }
    finally { setBusy(false); }
  }

  async function revoke() {
    setBusy(true); setError("");
    try {
      await fetch("/api/me/key", { method: "DELETE" });
      setPrefix(null); setFreshKey("");
    } finally { setBusy(false); }
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
      <h2 className="font-display text-xl font-bold text-navy-900">My API key</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Plug Jumcart Trade checks into your own system. Your key is tied to
        your account — API checks use the same checks as this dashboard.
      </p>
      {freshKey ? (
        <div className="mt-4 rounded-xl bg-gold-100/60 px-4 py-3">
          <p className="text-sm font-bold text-navy-900">Copy your key now — it shows only once:</p>
          <code className="mt-1 block break-all text-sm text-navy-900">{freshKey}</code>
        </div>
      ) : prefix ? (
        <p className="mt-4 text-sm text-slate-600">
          Active key: <code className="font-semibold text-navy-900">{prefix}…</code>
        </p>
      ) : (
        <p className="mt-4 text-sm text-slate-600">No API key yet.</p>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={create} disabled={busy}
          className="rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-400 disabled:opacity-60">
          {prefix ? "Create a new key" : "Create my API key"}
        </button>
        {prefix && (
          <button type="button" onClick={revoke} disabled={busy}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-red-400 disabled:opacity-60">
            Revoke key
          </button>
        )}
      </div>
    </section>
  );
}
