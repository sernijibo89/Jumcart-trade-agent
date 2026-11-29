"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";
import { productsForCorridor } from "@/lib/products";
import { loadLovedStats, type LovedStats } from "@/lib/stats";

// "Where it's loved" — five corridors as dropdowns, one tap to open.
// Each dropdown lists that corridor's products (about 100 per corridor),
// so the homepage stays short instead of a long wall of cards.
// The visitor's own checks, read from this device only, show on each
// corridor's header. No counts from other exporters are shown, because
// there is no shared database yet: the honest line under the list says
// so plainly.
export default function LovedSection() {
  const [stats, setStats] = useState<LovedStats | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    setStats(loadLovedStats());
    // A link from the corridors page carries the corridor in the address
    // (#ng-gh) — open that dropdown when the visitor arrives.
    const hash = window.location.hash.replace("#", "");
    if (CORRIDORS.some((c) => c.id === hash)) setOpenId(hash);
  }, []);

  return (
    <section id="where-its-loved" className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <div className="gold-rule" />
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
          Where it&apos;s loved
        </p>
        <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Where it&apos;s loved
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Five corridors. One check. Tap a corridor to see the products that
          move on it.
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

        <div className="mt-10 space-y-4">
          {CORRIDORS.map((corridor) => {
            const products = productsForCorridor(corridor.id);
            const open = openId === corridor.id;
            const ownChecks =
              stats?.checksByCorridor[corridorLabel(corridor)] ?? 0;
            return (
              <div
                key={corridor.id}
                id={corridor.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : corridor.id)}
                  className="flex w-full items-center gap-4 px-6 py-5 text-left transition hover:bg-gold-100/40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-bold text-navy-900">
                      {corridorLabel(corridor)}
                    </span>
                    <span className="mt-0.5 block text-sm text-slate-600">
                      {products.length} products
                      {ownChecks > 0 &&
                        ` · ${ownChecks} check${ownChecks === 1 ? "" : "s"} by you`}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 text-xl font-bold text-navy-900"
                  >
                    {open ? "−" : "+"}
                  </span>
                </button>

                {open && (
                  <div className="border-t border-slate-200 px-6 py-5">
                    <ul className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                      {products.map((product) => (
                        <li key={product.name}>
                          <Link
                            href={`/check?corridor=${corridor.id}&goods=${encodeURIComponent(product.name)}`}
                            className="block rounded-full bg-slate-50 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-gold-100 hover:text-navy-900"
                          >
                            <span className="font-mono font-bold text-navy-900">
                              {product.hs}
                            </span>{" "}
                            {product.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/check"
                      className="mt-5 inline-block font-semibold text-gold-700 underline"
                    >
                      Run a check on this corridor →
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
