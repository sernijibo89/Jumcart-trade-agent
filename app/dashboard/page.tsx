"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  clearSavedChecks,
  loadSavedChecks,
  type SavedCheck,
} from "@/lib/saved-checks";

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
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setChecks(loadSavedChecks());
  }, []);

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearSavedChecks();
    setChecks([]);
    setConfirmClear(false);
  }

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          My checks
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Every check you ran on this device, newest first. Saved on this
          device only, until accounts arrive.
        </p>

        {checks === null ? (
          <p className="mt-10 text-slate-500">Loading your checks…</p>
        ) : checks.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center shadow-card">
            <p className="font-display text-2xl font-bold text-navy-900">
              No checks yet
            </p>
            <p className="mt-3 text-slate-600">
              Run your first check — it takes about two minutes, and it is
              free.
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
            <div className="mt-10 space-y-4">
              {checks.map((check) => (
                <div
                  key={check.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
                >
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="text-lg font-bold text-navy-900">
                      {check.goods || "Untitled shipment"}
                    </h2>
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

        <p className="mt-10 text-sm text-slate-500">
          Your checks live in this browser only. If you change phone or
          clear your browser data, this list is gone. Accounts are coming —
          then your checks will follow you.
        </p>
      </main>
    </div>
  );
}
