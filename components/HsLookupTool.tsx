"use client";

import { useState } from "react";
import Link from "next/link";
import { AGRO_HS_CODES, findHsCode, isAgroChapter } from "@/lib/corridors";

type LookupResult =
  | { kind: "known"; code: string; description: string }
  | { kind: "agro-unknown"; code: string }
  | { kind: "not-agro"; code: string }
  | { kind: "error"; message: string };

export default function HsLookupTool() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);
  const [filter, setFilter] = useState("");

  function lookUp() {
    const clean = input.replace(/[^0-9]/g, "");
    if (![4, 6, 8, 10].includes(clean.length)) {
      setResult({
        kind: "error",
        message:
          "Type 4, 6, 8 or 10 digits — for example 120242.",
      });
      return;
    }
    const known = findHsCode(clean);
    if (known) {
      setResult({
        kind: "known",
        code: clean,
        description: known.description,
      });
      return;
    }
    if (isAgroChapter(clean)) {
      setResult({ kind: "agro-unknown", code: clean });
      return;
    }
    setResult({ kind: "not-agro", code: clean });
  }

  const q = filter.trim().toLowerCase();
  const shown = AGRO_HS_CODES.filter(
    (e) =>
      q === "" ||
      e.code.includes(q) ||
      e.description.toLowerCase().includes(q),
  );

  return (
    <div>
      {/* Lookup box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-7">
        <label
          htmlFor="hs-lookup-input"
          className="block text-sm font-semibold text-navy-900"
        >
          Type an HS code
        </label>
        <div className="mt-2 flex flex-wrap gap-3">
          <input
            id="hs-lookup-input"
            type="text"
            inputMode="numeric"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                lookUp();
              }
            }}
            placeholder="e.g. 120242"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-3 font-mono focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
          />
          <button
            type="button"
            onClick={lookUp}
            className="rounded-full bg-gold-500 px-7 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Look it up
          </button>
        </div>

        {result && result.kind === "error" && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {result.message}
          </p>
        )}

        {result && result.kind === "known" && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="font-mono text-lg font-bold text-navy-900">
              {result.code}
            </p>
            <p className="mt-1 text-lg font-semibold text-navy-900">
              {result.description}
            </p>
            <p className="mt-2 leading-relaxed text-emerald-800">
              This is a farm good. The checker covers it.
            </p>
            <Link
              href={`/check?hs=${result.code}`}
              className="mt-4 inline-block rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800"
            >
              Check a file with this code →
            </Link>
          </div>
        )}

        {result && result.kind === "agro-unknown" && (
          <div className="mt-5 rounded-xl border border-gold-300 bg-gold-100/60 p-5">
            <p className="font-mono text-lg font-bold text-navy-900">
              {result.code}
            </p>
            <p className="mt-2 leading-relaxed text-slate-700">
              This is a farm good, but it is not on our list yet. You can
              still type it in the checker — the checker will tell you if it
              is a farm good.
            </p>
            <Link
              href={`/check?hs=${result.code}`}
              className="mt-4 inline-block rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800"
            >
              Try it in the checker →
            </Link>
          </div>
        )}

        {result && result.kind === "not-agro" && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <p className="font-mono text-lg font-bold text-navy-900">
              {result.code}
            </p>
            <p className="mt-2 leading-relaxed text-slate-700">
              This is not a farm good. The checker only covers food and farm
              goods (chapters 01–24).
            </p>
          </div>
        )}
      </div>

      {/* Full list of codes */}
      <div className="mt-10 rounded-2xl border border-slate-200 p-7 shadow-card">
        <h2 className="font-display text-2xl font-bold text-navy-900">
          All farm-goods codes we know
        </h2>
        <p className="mt-2 text-slate-600">
          {AGRO_HS_CODES.length} codes. Type a code or a word to filter the
          list.
        </p>
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by code or words — e.g. 1202 or groundnuts"
          aria-label="Filter the HS code list"
          className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
        />
        {shown.length === 0 ? (
          <p className="mt-5 text-slate-600">
            Nothing matches that filter. Try a different word or code.
          </p>
        ) : (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((entry) => (
              <li
                key={entry.code}
                className="flex items-baseline gap-3 rounded-lg bg-slate-50 px-4 py-3"
              >
                <span className="font-mono text-sm font-bold text-navy-900">
                  {entry.code}
                </span>
                <span className="text-sm text-slate-600">
                  {entry.description}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
