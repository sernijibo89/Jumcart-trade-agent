// "Do you have the papers for this route?" — a Yes/No list shown under
// the check results. Tap No on any paper and the official site where to
// get it opens up, with what you need and the steps. Answers stay on
// this device; they are not sent anywhere.
"use client";

import { useState } from "react";
import { documentsForCorridor } from "@/lib/corridor-documents";
import { corridorLabel, findCorridor } from "@/lib/corridors";
import DocumentDetail from "@/components/DocumentDetail";

export default function PapersChecklist({ corridorId }: { corridorId: string }) {
  const corridor = findCorridor(corridorId);
  const docs = documentsForCorridor(corridorId);
  const [answers, setAnswers] = useState<Record<string, boolean | null>>({});

  const missing = docs.filter((d) => answers[d.id] === false).length;
  const answered = docs.filter((d) => answers[d.id] !== undefined && answers[d.id] !== null).length;

  function answer(id: string, value: boolean) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
        Papers for this route
      </p>
      <h2 className="mt-2 font-display text-2xl font-bold text-navy-900">
        Do you have the papers for {corridorLabel(corridor)}?
      </h2>
      <p className="mt-3 leading-relaxed text-slate-600">
        Answer for each paper below. If you do not have one, tap{" "}
        <span className="font-bold text-navy-900">No</span> — we show you the
        official site where to get it, what you need, and the steps. If a
        paper does not apply to your goods (for example, processed-food
        papers for fresh yams), tap <span className="font-bold text-navy-900">Yes</span> —
        it means you do not need it.
      </p>

      {answered > 0 && (
        <p
          className={`mt-4 rounded-xl border px-4 py-3 font-semibold ${
            missing === 0
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          {missing === 0
            ? `You have all ${docs.length} papers for this route.`
            : `You still need ${missing} paper${missing === 1 ? "" : "s"} — the official sites are open below.`}
        </p>
      )}

      <ul className="mt-6 space-y-4">
        {docs.map((doc, i) => {
          const value = answers[doc.id] ?? null;
          return (
            <li
              key={doc.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-snug text-navy-900">
                    <span className="mr-2 text-slate-400">{i + 1}.</span>
                    {doc.name}
                  </p>
                  {doc.appliesTo && (
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-gold-700">
                      {doc.appliesTo}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => answer(doc.id, true)}
                    aria-pressed={value === true}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                      value === true
                        ? "bg-emerald-600 text-white"
                        : "border border-slate-300 text-navy-900 hover:border-emerald-500"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => answer(doc.id, false)}
                    aria-pressed={value === false}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                      value === false
                        ? "bg-red-600 text-white"
                        : "border border-slate-300 text-navy-900 hover:border-red-500"
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>

              {value === true && (
                <p className="mt-3 text-sm font-semibold text-emerald-700">
                  Good — keep it with the pack.
                </p>
              )}
              {value === false && <DocumentDetail doc={doc} />}
            </li>
          );
        })}
      </ul>

      {answered > 0 && (
        <button
          type="button"
          onClick={() => setAnswers({})}
          className="mt-5 text-sm font-semibold text-slate-500 underline transition hover:text-navy-900"
        >
          Clear my answers
        </button>
      )}

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        Checked 29 Nov 2026 against official agency and government sites.
        Rules change fast — confirm with the agency or your clearing agent
        before you ship. Your answers stay on this device and are not sent
        anywhere.
      </p>
    </section>
  );
}
