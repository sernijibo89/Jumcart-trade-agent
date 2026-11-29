"use client";

import { AGRO_HS_CODES, corridorLabel, type Corridor } from "@/lib/corridors";

function StatusBadge({ status }: { status: Corridor["status"] }) {
  if (status === "live") {
    return (
      <span className="rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-bold uppercase text-emerald-800">
        Live now
      </span>
    );
  }
  return (
    <span className="rounded-full border border-gold-300 bg-gold-100 px-3 py-1 text-xs font-bold uppercase text-gold-700">
      Opening soon
    </span>
  );
}

export default function CorridorCard({ corridor }: { corridor: Corridor }) {
  const goods = corridor.commonGoods
    .map((code) => AGRO_HS_CODES.find((entry) => entry.code === code))
    .filter((entry): entry is { code: string; description: string } => Boolean(entry));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl font-bold text-navy-900">
          {corridorLabel(corridor)}
        </h3>
        <StatusBadge status={corridor.status} />
      </div>
      <p className="mt-2 text-slate-600">{corridor.goodsFocus}.</p>

      <h4 className="mt-6 font-bold text-navy-900">Common goods on this route</h4>
      <ul className="mt-3 flex flex-wrap gap-2">
        {goods.map((entry) => (
          <li
            key={entry.code}
            className="rounded-full bg-slate-50 px-3 py-1.5 text-sm text-slate-700"
          >
            <span className="font-mono font-bold text-navy-900">{entry.code}</span>{" "}
            {entry.description}
          </li>
        ))}
      </ul>

      <h4 className="mt-6 font-bold text-navy-900">Documents you need</h4>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {corridor.requiredDocuments.map((doc) => (
          <li key={doc} className="flex items-start gap-2.5 text-slate-700">
            <span className="mt-0.5 font-bold text-gold-600">✓</span>
            {doc}
          </li>
        ))}
      </ul>

      <p className="mt-5 rounded-xl border border-gold-200 bg-gold-100/60 px-5 py-4 text-slate-700">
        {corridor.originRulePlain}
      </p>

      <button
        type="button"
        onClick={() => window.print()}
        className="mt-5 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 hover:bg-gold-100/50"
      >
        Print this checklist
      </button>
    </div>
  );
}
