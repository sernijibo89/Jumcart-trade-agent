"use client";

import { useState } from "react";
import Link from "next/link";
import type { CheckSuggestion, CheckSummary, Finding } from "@/lib/checks";
import type { FixGuide } from "@/lib/ai-check";
import { corridorLabel, findCorridor } from "@/lib/corridors";
import type { SavedCheck } from "@/lib/saved-checks";
import type { ShareExpiryDays } from "@/lib/share";
import { stuckDaysSince, stuckText } from "@/lib/stuck-clock";
import type { MyBroker } from "@/lib/my-broker";
import PapersChecklist from "@/components/PapersChecklist";

type FindingFilter = "all" | "fix" | "flag" | "pass";

export interface CheckResultsProps {
  summary: CheckSummary;
  findings: Finding[];
  fixGuide: FixGuide[];
  aiNote: string;
  form: {
    corridor: string;
    exporterName: string;
    importerName: string;
    packingExporterName: string;
    goodsDescription: string;
    hsCode: string;
    declaredValue: string;
    currency: string;
    quantity: string;
    unit: string;
    unitPrice: string;
    invoiceNumber: string;
    packingListRef: string;
  };
  savedCheck: SavedCheck | null;
  myBroker: MyBroker | null;
  signedIn: boolean;
  shareExpiryDays: ShareExpiryDays;
  onChangeExpiry: (days: ShareExpiryDays) => void;
  sharedUrl: string | null;
  shareBusy: boolean;
  shareError: string;
  linkCopied: boolean;
  copied: boolean;
  stuckDate: string;
  stuckSaved: boolean;
  fixedPapersMade: boolean;
  whatsappHref: string;
  brokerHref: string;
  onStuckDateChange: (v: string) => void;
  onSaveStuckDate: () => void;
  onApplySuggestion: (s: CheckSuggestion) => void;
  onCopyShareLink: () => void;
  onCopyForBroker: () => void;
  onDownloadPdf: () => void;
  onDownloadFixedPapers: () => void;
  onDownloadCertificate: () => void;
  onCheckAnother: () => void;
  onEditInputs: () => void;
}

function badgeStyle(result: string): string {
  if (result === "pass") return "border-emerald-200 bg-emerald-100 text-emerald-800";
  if (result === "fix") return "border-red-200 bg-red-100 text-red-800";
  return "border-amber-200 bg-amber-100 text-amber-800";
}

function statusLabel(result: string): string {
  if (result === "pass") return "Pass";
  if (result === "fix") return "Fix";
  return "Look";
}

export default function CheckResultsView(props: CheckResultsProps) {
  const {
    summary,
    findings,
    fixGuide,
    aiNote,
    form,
    savedCheck,
    myBroker,
    signedIn,
    shareExpiryDays,
    onChangeExpiry,
    sharedUrl,
    shareBusy,
    shareError,
    linkCopied,
    copied,
    stuckDate,
    stuckSaved,
    fixedPapersMade,
    whatsappHref,
    brokerHref,
    onStuckDateChange,
    onSaveStuckDate,
    onApplySuggestion,
    onCopyShareLink,
    onCopyForBroker,
    onDownloadPdf,
    onDownloadFixedPapers,
    onDownloadCertificate,
    onCheckAnother,
    onEditInputs,
  } = props;

  const [filter, setFilter] = useState<FindingFilter>("all");
  const [showTools, setShowTools] = useState(false);

  const corridor = findCorridor(form.corridor);
  const certificateReady = summary.fixCount === 0;
  const visibleFindings =
    filter === "all" ? findings : findings.filter((f) => f.result === filter);

  function guideFor(check: string): FixGuide | undefined {
    return fixGuide.find((g) => g.check === check);
  }

  return (
    <section className="space-y-8">
      {/* 1. Verdict & KPI Scorecard Cards */}
      <div className="rounded-2xl bg-navy-950 p-6 text-white shadow-lift sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              Step 4 · Results &amp; Share
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              {summary.verdict}
            </h2>
            {aiNote && <p className="mt-2 text-sm text-slate-300">{aiNote}</p>}
          </div>
          <button
            type="button"
            onClick={onEditInputs}
            className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:border-gold-400"
          >
            ← Edit shipment details
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Passed
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {summary.passCount}
            </p>
          </div>
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Needs a look
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {summary.flagCount}
            </p>
          </div>
          <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-300">
              Needs a fix
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {summary.fixCount}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Shipment Snapshot Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
          <h3 className="font-display text-lg font-bold text-navy-900">
            Shipment snapshot
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-100">
              <tr>
                <th className="w-44 bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  Corridor
                </th>
                <td className="px-6 py-3 text-slate-700">
                  {corridorLabel(corridor)}
                </td>
                <th className="w-44 bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  HS code
                </th>
                <td className="px-6 py-3 font-mono text-slate-700">
                  {form.hsCode || "—"}
                </td>
              </tr>
              <tr>
                <th className="bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  Goods
                </th>
                <td className="px-6 py-3 text-slate-700">
                  {form.goodsDescription || "—"}
                </td>
                <th className="bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  Declared value
                </th>
                <td className="px-6 py-3 text-slate-700">
                  {form.declaredValue
                    ? `${form.currency} ${form.declaredValue}`
                    : "—"}
                </td>
              </tr>
              <tr>
                <th className="bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  Exporter (Invoice)
                </th>
                <td className="px-6 py-3 text-slate-700">
                  {form.exporterName || "—"}
                </td>
                <th className="bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  Exporter (Packing)
                </th>
                <td className="px-6 py-3 text-slate-700">
                  {form.packingExporterName || "—"}
                </td>
              </tr>
              <tr>
                <th className="bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  Importer
                </th>
                <td className="px-6 py-3 text-slate-700">
                  {form.importerName || "—"}
                </td>
                <th className="bg-slate-50/60 px-6 py-3 font-semibold text-navy-900">
                  Invoice / PL Ref
                </th>
                <td className="px-6 py-3 text-slate-700">
                  {form.invoiceNumber || "—"} / {form.packingListRef || "—"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Findings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <h3 className="font-display text-lg font-bold text-navy-900">
            Paperwork findings ({visibleFindings.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", `All (${findings.length})`],
                ["fix", `Fix (${summary.fixCount})`],
                ["flag", `Look (${summary.flagCount})`],
                ["pass", `Pass (${summary.passCount})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  filter === id
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-slate-300 bg-white text-navy-900 hover:border-gold-500"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Check</th>
                <th className="px-6 py-3">Details &amp; Action</th>
                <th className="px-6 py-3 text-right">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleFindings.map((f, i) => {
                const guide = f.result === "fix" ? guideFor(f.check) : undefined;
                return (
                  <tr key={`${f.check}-${i}`} className="align-top">
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${badgeStyle(f.result)}`}
                      >
                        {statusLabel(f.result)}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-navy-900">
                      {f.check}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <p className="leading-relaxed">{f.explanation}</p>
                      {f.suggestion && (
                        <button
                          type="button"
                          onClick={() => onApplySuggestion(f.suggestion!)}
                          className="mt-2 rounded-full bg-gold-500 px-4 py-1.5 text-xs font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                        >
                          Use {f.suggestion.label} →
                        </button>
                      )}
                      {guide && (
                        <div className="mt-3 rounded-xl border border-gold-300 bg-gold-100/50 p-3">
                          <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                            How to fix it
                          </p>
                          <ol className="mt-1 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                            {guide.steps.map((step, j) => (
                              <li key={j}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-xs text-slate-500">
                      {f.source === "ai" ? "AI" : "Rules"} · {f.confidence}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Action & Sharing Cards (2-column grid) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Private Share Link Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h3 className="font-display text-xl font-bold text-navy-900">
            Private share link
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Create an expiring, revocable link for your broker or buyer. No
            shipment details are exposed in the URL.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              aria-label="Share link expiration"
              value={shareExpiryDays}
              onChange={(e) =>
                onChangeExpiry(Number(e.target.value) as ShareExpiryDays)
              }
              className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900"
            >
              <option value={7}>Expires in 7 days</option>
              <option value={14}>Expires in 14 days</option>
              <option value={30}>Expires in 30 days</option>
            </select>
            <button
              type="button"
              disabled={shareBusy}
              onClick={onCopyShareLink}
              className="rounded-full bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:opacity-60"
            >
              {shareBusy
                ? "Creating link…"
                : linkCopied
                  ? "Link copied ✓"
                  : signedIn
                    ? "Create & copy private link"
                    : "Sign in to share link →"}
            </button>
          </div>
          {sharedUrl && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              <span className="font-semibold">
                Ready (expires in {shareExpiryDays} days):{" "}
              </span>
              <a
                href={sharedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline"
              >
                {sharedUrl}
              </a>
            </div>
          )}
          {shareError && (
            <p role="alert" className="mt-3 text-sm font-medium text-red-700">
              {shareError}
            </p>
          )}
        </div>

        {/* Reports & Broker Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h3 className="font-display text-xl font-bold text-navy-900">
            PDFs &amp; broker handoff
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Download official PDFs or send the summary directly to your broker.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onDownloadPdf}
              className="rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
            >
              Download PDF report ↓
            </button>
            <button
              type="button"
              onClick={onDownloadFixedPapers}
              className="rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-400"
            >
              Get fixed papers (PDF) ↓
            </button>
            {certificateReady && (
              <button
                type="button"
                onClick={onDownloadCertificate}
                className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Download trust report ↓
              </button>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
            >
              WhatsApp broker →
            </a>
            {myBroker && (
              <a
                href={brokerHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
              >
                Send to my broker →
              </a>
            )}
            <button
              type="button"
              onClick={onCopyForBroker}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
            >
              {copied ? "Copied ✓" : "Copy text summary"}
            </button>
          </div>
          {fixedPapersMade && (
            <p className="mt-3 text-xs font-medium text-emerald-700">
              Fixed papers saved — find them again in My checks on your dashboard.
            </p>
          )}
        </div>
      </div>

      {/* 5. Collapsible Additional Tools (Stuck Clock + Corridor Papers) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-navy-900">
              Corridor papers checklist &amp; stuck-port clock
            </h3>
            <p className="text-sm text-slate-600">
              Tick off required border documents or calculate demurrage if a pack is stuck.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTools((v) => !v)}
            className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
          >
            {showTools ? "Hide tools ↑" : "Open checklist & clock ↓"}
          </button>
        </div>

        {showTools && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h4 className="font-bold text-navy-900">
                When did this pack get stuck? (optional)
              </h4>
              <p className="mt-1 text-sm text-slate-600">
                A pack stuck 3 days at Apapa burns about $375.
              </p>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <input
                  id="stuck-date"
                  type="date"
                  value={stuckDate}
                  onChange={(e) => onStuckDateChange(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={onSaveStuckDate}
                  disabled={!stuckDate}
                  className="rounded-full bg-navy-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {stuckSaved ? "Saved ✓" : "Save date"}
                </button>
              </div>
              {savedCheck?.stuckSince &&
                stuckDaysSince(savedCheck.stuckSince) !== null && (
                  <p className="mt-3 text-sm font-bold text-red-700">
                    {stuckText(stuckDaysSince(savedCheck.stuckSince) ?? 0)}
                  </p>
                )}
            </div>
            <PapersChecklist corridorId={form.corridor} />
          </div>
        )}
      </div>

      {/* Footer navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <button
          type="button"
          onClick={onCheckAnother}
          className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
        >
          ← Check another file
        </button>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-800"
          >
            Open my dashboard →
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
          >
            Talk to us
          </Link>
        </div>
      </div>
    </section>
  );
}
