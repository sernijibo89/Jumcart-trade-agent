"use client";

import { useState } from "react";
import Link from "next/link";
import { AGRO_HS_CODES, corridorLabel, type Corridor } from "@/lib/corridors";
import { documentsForCorridor } from "@/lib/corridor-documents";
import DocumentDetail from "@/components/DocumentDetail";
import { productsForCorridor } from "@/lib/products";

function StatusBadge() {
  return (
    <span className="rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-bold uppercase text-emerald-800">
      Live now
    </span>
  );
}

function printChecklist(corridor: Corridor) {
  const docs = documentsForCorridor(corridor.id);
  const goods = corridor.commonGoods
    .map((code) => AGRO_HS_CODES.find((entry) => entry.code === code))
    .filter((entry): entry is { code: string; description: string } => Boolean(entry));
  const label = corridorLabel(corridor);
  const status = "Live now";
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" /><title>Checklist — ${label} — Jumcart Trade</title><style>
    * { box-sizing: border-box; }
    body { font-family: Georgia, 'Times New Roman', serif; color: #111; margin: 40px; line-height: 1.5; }
    h1 { font-size: 26px; margin: 0 0 4px; }
    .sub { color: #555; margin: 0 0 20px; }
    .badge { display: inline-block; border: 1px solid #999; border-radius: 999px; padding: 2px 10px; font-size: 12px; font-weight: bold; text-transform: uppercase; margin-bottom: 16px; }
    h2 { font-size: 16px; margin: 22px 0 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
    ul { list-style: none; padding: 0; margin: 0; }
    li { margin: 7px 0; }
    .box { display: inline-block; width: 14px; height: 14px; border: 1.5px solid #111; margin-right: 8px; vertical-align: -2px; }
    code { font-family: ui-monospace, monospace; font-weight: bold; }
    .rule { background: #f5f5f5; border: 1px solid #ddd; padding: 12px 14px; margin-top: 6px; }
    footer { margin-top: 28px; font-size: 12px; color: #555; border-top: 1px solid #ccc; padding-top: 10px; }
  </style></head><body>
    <h1>${label}</h1>
    <p class="sub">Export paperwork checklist — ${corridor.goodsFocus}.</p>
    <span class="badge">${status}</span>
    <h2>Common goods on this route</h2>
    <ul>${goods.map((g) => `<li><code>${g.code}</code> — ${g.description}</li>`).join("")}</ul>
    <h2>Documents you need — tick each one off</h2>
    <ul>${docs.map((d) => `<li><span class="box"></span>${d.name}${d.officialUrl ? ` — official site: ${d.officialLabel || d.officialUrl} (${d.officialUrl})` : d.officialNote ? ` — ${d.officialNote}` : ""}${d.appliesTo ? ` [${d.appliesTo}]` : ""}</li>`).join("")}</ul>
    <h2>AfCFTA origin rule, in plain words</h2>
    <p class="rule">${corridor.originRulePlain}</p>
    <footer>Jumcart Trade — paperwork, checked. Jumcart is part of P. Gonze Consultancy. Questions? Write to enquiry@jumcart.com. Printed ${today}. Check your pack free at jumcart-tade-agent.vercel.app/check — your broker makes the final call on every pack.</footer>
    <script>window.onload = function () { window.print(); };</script>
  </body></html>`;
  const win = window.open("", "_blank", "width=800,height=900");
  if (!win) return false;
  win.document.write(html);
  win.document.close();
  win.focus();
  window.setTimeout(() => {
    try {
      win.print();
    } catch {
      /* The onload handler already printed. */
    }
  }, 600);
  return true;
}

export default function CorridorCard({ corridor }: { corridor: Corridor }) {
  const [printBlocked, setPrintBlocked] = useState(false);
  const [openDoc, setOpenDoc] = useState<string | null>(null);
  const docs = documentsForCorridor(corridor.id);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl font-bold text-navy-900">
          {corridorLabel(corridor)}
        </h3>
        <StatusBadge />
      </div>
      <p className="mt-2 text-slate-600">{corridor.goodsFocus}.</p>

      <p className="mt-5">
        <Link
          href={`/#${corridor.id}`}
          className="font-semibold text-gold-700 underline"
        >
          See all {productsForCorridor(corridor.id).length} products on this
          route →
        </Link>
      </p>

      <h4 className="mt-6 font-bold text-navy-900">Documents you need</h4>
      <p className="mt-1 text-sm text-slate-500">
        Tap any paper to see who issues it, what you need, and the official
        site to get it. Checked 29 Nov 2026.
      </p>
      <ul className="mt-3 space-y-2">
        {docs.map((doc) => {
          const open = openDoc === doc.id;
          return (
            <li key={doc.id} className="rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setOpenDoc(open ? null : doc.id)}
                aria-expanded={open}
                className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="text-slate-700">
                  <span className="mr-2 font-bold text-gold-600">✓</span>
                  {doc.name}
                  {doc.appliesTo && (
                    <span className="ml-2 text-xs font-bold uppercase tracking-wide text-gold-700">
                      {doc.appliesTo}
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-bold text-gold-600">
                  {open ? "−" : "+"}
                </span>
              </button>
              {open && (
                <div className="px-4 pb-4">
                  <DocumentDetail doc={doc} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-5 rounded-xl border border-gold-200 bg-gold-100/60 px-5 py-4 text-slate-700">
        {corridor.originRulePlain}
      </p>

      <button
        type="button"
        onClick={() => {
          setPrintBlocked(false);
          if (!printChecklist(corridor)) setPrintBlocked(true);
        }}
        className="mt-5 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 hover:bg-gold-100/50"
      >
        Print this checklist
      </button>
      {printBlocked && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          The checklist window was blocked. Please allow pop-ups for this site
          and tap the button again — only this corridor prints.
        </p>
      )}
    </div>
  );
}
