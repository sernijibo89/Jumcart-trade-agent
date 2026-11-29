"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";
import { loadLovedStats, type LovedStats } from "@/lib/stats";

// "Where it's loved" — five corridor cards plus the visitor's own
// checks, read from this device only. No counts from other exporters
// are shown, because there is no shared database yet: the honest line
// under the cards says so plainly.
export default function LovedSection() {
  const [stats, setStats] = useState<LovedStats | null>(null);

  useEffect(() => {
    setStats(loadLovedStats());
  }, []);

  return (
    <section className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <div className="gold-rule" />
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
          Where it&apos;s loved
        </p>
        <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Where it&apos;s loved
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Five corridors. One check. See where exporters are running checks.
        </p>
        <p className="mt-4 text-slate-700">
          On this device,{" "}
          {stats === null ? (
            "loading your checks…"
          ) : stats.totalChecks === 0 ? (
            <>
              you have not run a check yet —{" "}
              <Link
                href="/check"
                className="font-semibold text-gold-700 underline"
              >
                try the free demo
              </Link>
              .
            </>
          ) : (
            <>
              you have run {stats.totalChecks} check
              {stats.totalChecks === 1 ? "" : "s"}.
            </>
          )}
        </p>
        {stats && stats.mostCheckedCorridor && (
          <p className="mt-1 font-semibold text-navy-900">
            Your most-checked corridor: {stats.mostCheckedCorridor}
          </p>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CORRIDORS.map((corridor) => (
            <div
              key={corridor.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
            >
              <h3 className="text-lg font-bold text-navy-900">
                {corridorLabel(corridor)}
              </h3>
              <p className="mt-2 text-slate-600">
                Covers {corridor.commonGoods.length} goods codes.
              </p>
              <Link
                href="/check"
                className="mt-4 inline-block font-semibold text-gold-700 underline"
              >
                Run a check on this corridor →
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-8 text-sm text-slate-500">
          Live counts from every exporter will show here once our shared
          database is connected.
        </p>
      </div>
    </section>
  );
}
