"use client";

// One shared check, opened from a link — no account, no database.
// The whole report rides in the link itself (?d=), so anyone with
// the link can read it. Read-only: nothing here can be changed or filed.

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { decodeSharedCheck } from "@/lib/share";
import {
  buildCheckReportPdf,
  checkReportPdfFilename,
  reportRef,
} from "@/lib/check-report-pdf";
import type { SavedCheck } from "@/lib/saved-checks";

function valueOrDash(value: string | undefined): string {
  const v = (value ?? "").trim();
  return v ? v : "—";
}

function SharedReport({ check }: { check: SavedCheck }) {
  const findings = check.findings ?? [];
  const fixes = findings.filter((f) => f.result === "fix");
  const flags = findings.filter((f) => f.result === "flag");
  const passes = findings.filter((f) => f.result === "pass");

  const quantity = (check.quantity ?? "").trim()
    ? `${(check.quantity ?? "").trim()}${(check.unit ?? "").trim() ? ` ${(check.unit ?? "").trim()}` : ""}`
    : "—";
  const declaredValue = (check.declaredValue ?? "").trim()
    ? `${(check.declaredValue ?? "").trim()}${(check.currency ?? "").trim() ? ` ${(check.currency ?? "").trim()}` : ""}`
    : "—";

  function downloadPdf() {
    const doc = buildCheckReportPdf(check);
    doc.save(checkReportPdfFilename(check));
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
        Shared paperwork check
      </p>
      <p className="mt-4 rounded-xl border border-gold-300 bg-gold-100/60 px-4 py-3 text-sm font-semibold text-navy-900">Private link warning: anyone with this link can read this report. Do not forward it publicly. Ask the sender for a fresh report if you received it by mistake.</p>
      <p className="mt-2 text-sm text-slate-500">
        Report {reportRef(check.date)} · shared with you by the exporter or
        broker
      </p>

      {/* Verdict */}
      <div className="mt-4 rounded-2xl bg-navy-950 px-6 py-6 text-white shadow-lift sm:px-8">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          {check.verdict}
        </h1>
        <p className="mt-2 text-slate-300">
          {check.passCount} pass · {check.flagCount} need a look ·{" "}
          {check.fixCount} need a fix
        </p>
      </div>

      {/* Shipment at a glance */}
      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy-900">
          Shipment at a glance
        </h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          {[
            ["Goods", valueOrDash(check.goods)],
            ["HS code", check.hsCode ? `HS ${check.hsCode}` : "—"],
            ["Corridor", valueOrDash(check.corridor)],
            ["Exporter", valueOrDash(check.exporterName)],
            ["Importer", valueOrDash(check.importerName)],
            ["Quantity", quantity],
            ["Declared value", declaredValue],
            ["Invoice no.", valueOrDash(check.invoiceNumber)],
          ].map(([item, details], i) => (
            <div
              key={item}
              className={`flex flex-wrap gap-2 px-5 py-3 ${i % 2 === 1 ? "bg-slate-50" : ""}`}
            >
              <span className="w-36 shrink-0 font-bold text-navy-900">
                {item}
              </span>
              <span className="text-slate-700">{details}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Findings, grouped */}
      <section className="mt-8 space-y-6">
        {findings.length === 0 ? (
          <p className="leading-relaxed text-slate-600">
            Full findings were not saved for this check — ask the sender to
            run it again to get the complete report.
          </p>
        ) : (
          <>
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">
                What to fix — do this first
              </h2>
              {fixes.length === 0 ? (
                <p className="mt-3 leading-relaxed text-slate-600">
                  Nothing to fix.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {fixes.map((f, i) => (
                    <div
                      key={`${f.check}-${i}`}
                      className="rounded-2xl border border-red-200 bg-red-50 p-5"
                    >
                      <h3 className="font-bold text-navy-900">{f.check}</h3>
                      <p className="mt-1 leading-relaxed text-slate-700">
                        {f.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">
                Needs a look
              </h2>
              {flags.length === 0 ? (
                <p className="mt-3 leading-relaxed text-slate-600">
                  Nothing needs a look.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {flags.map((f, i) => (
                    <div
                      key={`${f.check}-${i}`}
                      className="rounded-2xl border border-gold-300 bg-gold-100/60 p-5"
                    >
                      <h3 className="font-bold text-navy-900">{f.check}</h3>
                      <p className="mt-1 leading-relaxed text-slate-700">
                        {f.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">
                Already passed
              </h2>
              {passes.length === 0 ? (
                <p className="mt-3 leading-relaxed text-slate-600">
                  Nothing passed yet.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {passes.map((f, i) => (
                    <div
                      key={`${f.check}-${i}`}
                      className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
                    >
                      <h3 className="font-bold text-navy-900">{f.check}</h3>
                      <p className="mt-1 leading-relaxed text-slate-700">
                        {f.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>

      <p className="mt-8 text-sm leading-relaxed text-slate-500">
        This report checks paperwork only. A licensed broker makes the final
        call before filing.
      </p>

      <div className="mt-6 flex flex-wrap gap-4">
        <button
          type="button"
          onClick={downloadPdf}
          className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
        >
          Download PDF report ↓
        </button>
        <Link
          href="/check"
          className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
        >
          Run your own check →
        </Link>
      </div>
    </main>
  );
}

function SharePageInner() {
  const params = useSearchParams();
  const check = useMemo(
    () => decodeSharedCheck(params.get("d") ?? ""),
    [params],
  );

  if (!check) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            This link does not open.
          </h1>
          <p className="mt-2 leading-relaxed text-slate-700">
            Ask the sender to send it again.
          </p>
        </div>
        <Link
          href="/check"
          className="mt-6 inline-block rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
        >
          Run your own check →
        </Link>
      </main>
    );
  }

  return <SharedReport check={check} />;
}

export default function SharePage() {
  return (
    <Suspense>
      <SharePageInner />
    </Suspense>
  );
}
