"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  clearSavedChecks,
  loadSavedChecks,
  SAVED_CHECKS_KEY,
  type SavedCheck,
} from "@/lib/saved-checks";
import {
  BROKER_PRICE,
  FREE_CHECKS,
  PACK_PRICE,
  canCheck,
  checksLeft,
  checksUsed,
  freeLeft,
  isUnlimited,
  loadUsage,
  planLabel,
  planSummary,
  takeJustSubscribed,
  USAGE_KEY,
  type Plan,
  type Usage,
} from "@/lib/usage";
import SubscribePanel from "@/components/SubscribePanel";
import VoucherRedeem from "@/components/VoucherRedeem";
import { buildMyDataPdf, myDataPdfFilename } from "@/lib/my-data-pdf";
import {
  buildCheckReportPdf,
  checkReportPdfFilename,
} from "@/lib/check-report-pdf";
import { whatsappReportUrl } from "@/lib/share";

function resultBadge(result: "pass" | "flag" | "fix"): {
  label: string;
  className: string;
} {
  if (result === "pass")
    return {
      label: "Pass",
      className:
        "border border-emerald-200 bg-emerald-100 text-emerald-800",
    };
  if (result === "flag")
    return {
      label: "Needs a look",
      className: "border border-gold-300 bg-gold-100 text-gold-700",
    };
  return {
    label: "Needs a fix",
    className: "border border-red-200 bg-red-100 text-red-800",
  };
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function DashboardPage() {
  const [checks, setChecks] = useState<SavedCheck[] | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [justSubscribed, setJustSubscribed] = useState<Plan | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [dataDeleted, setDataDeleted] = useState(false);
  // Which saved check is open, showing its full findings. One at a time.
  const [openCheckId, setOpenCheckId] = useState<string | null>(null);

  useEffect(() => {
    setChecks(loadSavedChecks());
    setUsage(loadUsage());
    // Shown once, after the user picks a plan — then cleared.
    setJustSubscribed(takeJustSubscribed());
  }, []);

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearSavedChecks();
    setChecks([]);
    setOpenCheckId(null);
    setConfirmClear(false);
  }

  function handleDownload() {
    const doc = buildMyDataPdf({ usage, checks: checks ?? [] });
    doc.save(myDataPdfFilename());
  }

  function handleDownloadReport(check: SavedCheck) {
    const doc = buildCheckReportPdf(check);
    doc.save(checkReportPdfFilename(check));
  }

  function handleDeleteAll() {
    if (!confirmDeleteAll) {
      setConfirmDeleteAll(true);
      return;
    }
    try {
      window.localStorage.removeItem(USAGE_KEY);
      window.localStorage.removeItem(SAVED_CHECKS_KEY);
    } catch {
      // Clearing local data must never break the page.
    }
    setChecks([]);
    setUsage(loadUsage());
    setJustSubscribed(null);
    setOpenCheckId(null);
    setConfirmDeleteAll(false);
    setDataDeleted(true);
  }

  function handleSubscribed(_plan: Plan) {
    setUsage(loadUsage());
    setJustSubscribed(takeJustSubscribed());
  }

  const left = usage ? checksLeft(usage) : null;
  const used = usage ? checksUsed(usage) : 0;
  const isBroker = usage ? isUnlimited(usage) : false;
  // Progress bar: checks left out of a 5-check pool (a pack tops it up).
  const barPercent =
    usage === null
      ? 0
      : isBroker
        ? 100
        : Math.min(100, Math.round(((left ?? 0) / FREE_CHECKS) * 100));
  const lowChecks = usage !== null && !isBroker && (left ?? 0) <= 1;

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <h1 className="font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
            Your dashboard
          </h1>
          {usage && (
            <span className="rounded-full border border-gold-300 bg-gold-100/60 px-4 py-1.5 text-sm font-bold text-navy-900">
              {planLabel(usage.plan)}
            </span>
          )}
          <a
            href="/api/auth/signout"
            className="ml-auto text-sm font-semibold text-slate-500 underline transition hover:text-navy-900"
          >
            Sign out
          </a>
        </div>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Your plan, your checks left, and every check you ran — in one place.
        </p>

        {justSubscribed && (
          <div
            role="status"
            className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-card"
          >
            {usage?.pendingPlan === justSubscribed ? (
              <>
                <p className="text-lg font-bold text-emerald-900">
                  Your {planSummary(justSubscribed)} is saved.
                </p>
                <p className="mt-2 leading-relaxed text-emerald-800">
                  Complete payment to activate your checks. If you already
                  paid,{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-gold-700 underline"
                  >
                    contact us
                  </Link>{" "}
                  and we will switch it on for you.
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-emerald-900">
                  You are on the {planSummary(justSubscribed)}.
                </p>
                <p className="mt-2 leading-relaxed text-emerald-800">
                  Your checks are ready to use.
                </p>
              </>
            )}
          </div>
        )}

        {/* Plan card */}
        {usage === null ? (
          <p className="mt-10 text-slate-500">Loading your plan…</p>
        ) : (
          <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
            {usage.pendingPlan && (
              <div className="mb-6 rounded-xl border border-gold-300 bg-gold-100/60 px-5 py-4">
                <p className="font-bold text-navy-900">
                  Payment pending — {planSummary(usage.pendingPlan)}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  Complete payment to activate your checks. If you already
                  paid,{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-gold-700 underline"
                  >
                    contact us
                  </Link>{" "}
                  and we will switch it on for you.
                </p>
              </div>
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-navy-900">
                {planLabel(usage.plan)}
              </h2>
              <p className="text-lg font-bold text-navy-900">
                {isBroker
                  ? "Unlimited checks"
                  : `${left} check${left === 1 ? "" : "s"} left`}
              </p>
            </div>

            {!isBroker && (
              <>
                <div
                  className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={left ?? 0}
                  aria-valuemin={0}
                  aria-valuemax={FREE_CHECKS}
                  aria-label="Checks left"
                >
                  <div
                    className="h-full rounded-full bg-gold-500 transition-all"
                    style={{ width: `${barPercent}%` }}
                  />
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {used} check{used === 1 ? "" : "s"} used
                  {usage.plan === "free"
                    ? ` · ${freeLeft(usage)} of your ${FREE_CHECKS} free checks left`
                    : ` · ${usage.paidChecks} paid check${usage.paidChecks === 1 ? "" : "s"} left in your pack`}
                  .
                </p>
              </>
            )}
            {isBroker && (
              <p className="mt-3 text-sm text-slate-600">
                {usage.plan === "broker-monthly" && usage.monthlyPassEnds
                  ? `Unlimited checks, on every corridor, until ${new Date(
                      usage.monthlyPassEnds,
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}. Buy the pass again to renew.`
                  : `Unlimited checks, on every corridor. You pay $${BROKER_PRICE} per cleared shipment — only when a shipment clears.`}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-4">
              {canCheck(usage) ? (
                <Link
                  href="/check"
                  className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                >
                  Run a check →
                </Link>
              ) : (
                <Link
                  href="/check"
                  className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                >
                  Get checks to run another →
                </Link>
              )}
              {usage.plan === "free" && (
                <a
                  href="#subscribe"
                  className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
                >
                  Get 5 more checks — ${PACK_PRICE}
                </a>
              )}
              {usage.plan !== "broker" && (
                <a
                  href="#subscribe"
                  className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
                >
                  Broker plan — ${BROKER_PRICE} per cleared shipment
                </a>
              )}
            </div>
          </section>
        )}

        {/* Quick actions */}
        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/check", label: "Run a check", note: "About two minutes" },
            { href: "/corridors", label: "Browse corridors", note: "5 corridors" },
            { href: "/api/sample-report", label: "See a sample report", note: "PDF, 1 page" },
            { href: "/contact", label: "Contact us", note: "enquiry@jumcart.com" },
          ].map((action) => (
            <Link
              key={action.href + action.label}
              href={action.href}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:border-gold-500 hover:shadow-lift"
            >
              <p className="font-bold text-navy-900">{action.label} →</p>
              <p className="mt-1 text-sm text-slate-500">{action.note}</p>
            </Link>
          ))}
        </section>

        {/* Subscribe / upgrade card */}
        {usage !== null && (
          <section id="subscribe" className="mt-10 scroll-mt-24">
            <SubscribePanel
              heading={
                lowChecks && usage.plan !== "free"
                  ? "Running low on checks?"
                  : usage.plan === "free"
                    ? "Want more checks?"
                    : "Top up or change your plan"
              }
              onSubscribed={handleSubscribed}
            />
          </section>
        )}

        {/* Check history */}
        <section className="mt-12">
          <h2 className="font-display text-3xl font-bold text-navy-900">
            My checks
          </h2>
          {checks === null ? (
            <p className="mt-6 text-slate-500">Loading your checks…</p>
          ) : checks.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center shadow-card">
              <p className="font-display text-2xl font-bold text-navy-900">
                No checks yet
              </p>
              <p className="mt-3 text-slate-600">
                Run your first check — it takes about two minutes, and your
                first {FREE_CHECKS} are free.
              </p>
              <Link
                href="/check"
                className="mt-6 inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
              >
                Run your first check →
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-6 space-y-4">
                {checks.map((check) => (
                  <div
                    key={check.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <h3 className="text-lg font-bold text-navy-900">
                        {check.goods || "Untitled shipment"}
                      </h3>
                      <span className="text-sm text-slate-500">
                        {formatDate(check.date)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {check.corridor}
                      {check.hsCode ? ` · HS ${check.hsCode}` : ""}
                    </p>
                    <p className="mt-3 font-semibold text-navy-900">
                      {check.verdict}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {check.passCount} pass · {check.flagCount} need a look ·{" "}
                      {check.fixCount} need a fix
                    </p>
                    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenCheckId(
                            openCheckId === check.id ? null : check.id,
                          )
                        }
                        className="text-sm font-semibold text-gold-700 underline"
                      >
                        {openCheckId === check.id
                          ? "Hide report ↑"
                          : "View report →"}
                      </button>
                      <Link
                        href="/check"
                        className="text-sm font-semibold text-gold-700 underline"
                      >
                        Check again →
                      </Link>
                    </p>
                    {openCheckId === check.id && (
                      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                        <h4 className="font-bold text-navy-900">
                          What the check found
                        </h4>
                        {check.findings && check.findings.length > 0 ? (
                          <div className="mt-4 space-y-6">
                            {(
                              [
                                {
                                  key: "fix",
                                  title: "What to fix",
                                  titleClass: "text-red-700",
                                  items: check.findings.filter(
                                    (f) => f.result === "fix",
                                  ),
                                },
                                {
                                  key: "flag",
                                  title: "Needs a look",
                                  titleClass: "text-gold-700",
                                  items: check.findings.filter(
                                    (f) => f.result === "flag",
                                  ),
                                },
                                {
                                  key: "pass",
                                  title: "Passed",
                                  titleClass: "text-emerald-700",
                                  items: check.findings.filter(
                                    (f) => f.result === "pass",
                                  ),
                                },
                              ] as const
                            ).map(
                              (group) =>
                                group.items.length > 0 && (
                                  <div key={group.key}>
                                    <h5
                                      className={`font-bold ${group.titleClass}`}
                                    >
                                      {group.title} ({group.items.length})
                                    </h5>
                                    <ul className="mt-3 space-y-4">
                                      {group.items.map((finding, i) => {
                                        const badge = resultBadge(
                                          finding.result,
                                        );
                                        return (
                                          <li key={i}>
                                            <span
                                              className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase ${badge.className}`}
                                            >
                                              {badge.label}
                                            </span>
                                            <p className="mt-2 font-semibold text-navy-900">
                                              {finding.check}
                                            </p>
                                            <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                              {finding.explanation}
                                            </p>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  </div>
                                ),
                            )}
                          </div>
                        ) : (
                          <p className="mt-3 text-sm leading-relaxed text-slate-600">
                            {check.passCount} pass · {check.flagCount} need a
                            look · {check.fixCount} need a fix. Full findings
                            were not saved for this check — run it again to get
                            the complete report.
                          </p>
                        )}
                        <div className="mt-5 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleDownloadReport(check)}
                            className="rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800"
                          >
                            Download this report (PDF) ↓
                          </button>
                          <a
                            href={whatsappReportUrl(check)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-emerald-500"
                          >
                            Send to my broker on WhatsApp →
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/check"
                  className="inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                >
                  Check another file →
                </Link>
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-red-400 hover:text-red-700"
                >
                  {confirmClear
                    ? "Tap again to clear all history"
                    : "Clear history"}
                </button>
              </div>
            </>
          )}
        </section>

        {/* Have a code? */}
        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Have a code?
          </h2>
          <p className="mt-2 text-slate-600">
            Paid with Nomba, or got a code from us? Enter it here and your
            checks are ready.
          </p>
          <div className="mt-4 max-w-md">
            <VoucherRedeem
              onRedeemed={() => {
                setUsage(loadUsage());
                setJustSubscribed(takeJustSubscribed());
              }}
            />
          </div>
        </section>

        {/* My data */}
        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            My data
          </h2>
          <p className="mt-2 leading-relaxed text-slate-600">
            Your plan, your checks, and your history belong to you. Download a
            copy any time, or delete everything from this device.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={handleDownload}
              className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
            >
              Download my data (PDF) ↓
            </button>
            <button
              type="button"
              onClick={handleDeleteAll}
              className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-red-400 hover:text-red-700"
            >
              {confirmDeleteAll
                ? "Tap again to delete all my data"
                : "Delete all my data"}
            </button>
          </div>
          {dataDeleted && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
            >
              Your data is deleted from this device.
            </p>
          )}
        </section>

        <p className="mt-10 text-sm text-slate-500">
          Your checks are saved in your dashboard.
        </p>
      </main>
    </div>
  );
}
