"use client";

import { useState } from "react";
import Link from "next/link";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";
import { documentsForCorridor } from "@/lib/corridor-documents";

const FLAGS: Record<string, string> = {
  "ng-gh": "🇳🇬 → 🇬🇭",
  "ng-ke": "🇳🇬 → 🇰🇪",
  "ng-za": "🇳🇬 → 🇿🇦",
  "gh-ng": "🇬🇭 → 🇳🇬",
  "ke-ug": "🇰🇪 → 🇺🇬",
};

const SCHEME_LABEL: Record<string, string> = {
  etls: "ECOWAS ETLS",
  afcfta: "AfCFTA",
  eac: "EAC",
};

export default function CorridorExplorer() {
  const [activeId, setActiveId] = useState(CORRIDORS[0].id);
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);

  const active = CORRIDORS.find((c) => c.id === activeId) ?? CORRIDORS[0];
  const docs = documentsForCorridor(active.id);

  return (
    <div>
      {/* Pill Tabs — horizontally scrollable on mobile */}
      <div className="mt-8 flex flex-nowrap gap-2 overflow-x-auto pb-2 snap-x sm:flex-wrap sm:overflow-visible sm:pb-0">
        {CORRIDORS.map((c) => {
          const isSelected = c.id === active.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setActiveId(c.id);
                setExpandedDoc(null);
              }}
              className={`shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition ${
                isSelected
                  ? "border-[#0A1120] bg-[#0A1120] text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#E5A93C] hover:text-[#0A1120]"
              }`}
            >
              <span className="mr-1.5">{FLAGS[c.id]}</span>
              {corridorLabel(c)}
            </button>
          );
        })}
      </div>

      {/* Active Route Card */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(10,17,32,0.04)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-display text-2xl font-bold text-[#0A1120]">
                {corridorLabel(active)}
              </h3>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                Live now
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 font-mono text-xs font-semibold text-slate-700">
                {SCHEME_LABEL[active.originScheme]}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {active.goodsFocus} · {active.commonGoods.length} HS headings covered ·{" "}
              {docs.length} required papers linked
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0A1120] transition hover:border-[#E5A93C]"
            >
              Print checklist
            </button>
            <Link
              href={`/check?corridor=${active.id}`}
              className="rounded-full bg-[#E5A93C] px-5 py-2 text-sm font-bold text-[#0A1120] transition hover:bg-[#D4962A]"
            >
              Check papers for this route →
            </Link>
          </div>
        </div>

        {/* 2-Column Document Checklist */}
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {docs.map((doc) => {
            const isOpen = expandedDoc === doc.name;
            return (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 transition hover:border-slate-300"
              >
                <button
                  type="button"
                  onClick={() => setExpandedDoc(isOpen ? null : doc.name)}
                  className="flex w-full items-start justify-between gap-2 text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0A1120]">{doc.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{doc.whoIssues}</p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-slate-400">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="mt-2.5 border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                    <p>{doc.short}</p>
                    {doc.officialUrl && (
                      <a
                        href={doc.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-block font-semibold text-[#0A1120] underline"
                      >
                        Official source: {doc.officialLabel} ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Trade Rule Callout */}
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-[#0A1120]">
          <span className="font-bold">Origin rule ({SCHEME_LABEL[active.originScheme]}): </span>
          {active.originRulePlain}
        </div>
      </div>
    </div>
  );
}
