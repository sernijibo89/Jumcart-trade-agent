"use client";
import { useEffect, useState } from "react";

export default function ReferralCard() {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d.referralCode) setLink(`https://www.jumcart.com/signin?ref=${d.referralCode}`); })
      .catch(() => {});
  }, []);
  if (!link) return null;
  const msg = encodeURIComponent(`Check your export paperwork before the port: ${link} — sign up with my link and we both get 2 free checks.`);
  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
      <h2 className="font-display text-xl font-bold text-navy-900">Invite a broker, both get 2 free checks</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Share your link. When they create an account, you both get 2 extra checks, added automatically.
      </p>
      <code className="mt-4 block break-all rounded-xl bg-slate-50 px-4 py-3 text-sm text-navy-900">{link}</code>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); }}
          className="rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-400">
          {copied ? "Copied ✓" : "Copy link"}
        </button>
        <a href={`https://wa.me/?text=${msg}`} target="_blank" rel="noreferrer"
          className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500">
          Share on WhatsApp
        </a>
      </div>
    </section>
  );
}
