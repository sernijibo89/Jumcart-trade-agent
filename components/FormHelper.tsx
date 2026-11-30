// Live form helper — what is missing, the value maths, the names,
// and the papers for the route, all updating as the user types.
// Deterministic only: no AI, no guessing, no blocking. The check
// always runs, even when this panel says something is missing.
"use client";

import { useState } from "react";
import { documentsForCorridor } from "@/lib/corridor-documents";
import { corridorLabel, findCorridor, isKnownCorridor } from "@/lib/corridors";
import {
  missingFields,
  nameMatch,
  valueMath,
  type FormHelperValues,
} from "@/lib/form-helper";

function CheckMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-5 w-5 shrink-0 text-emerald-600"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 10.5l4 4 8-9"
      />
    </svg>
  );
}

export default function FormHelper({ form }: { form: FormHelperValues }) {
  const [papersOpen, setPapersOpen] = useState(false);
  const missing = missingFields(form);
  const maths = valueMath(form);
  const names = nameMatch(form);
  const corridorKnown = isKnownCorridor(form.corridor);
  const corridor = findCorridor(form.corridor);
  const docs = corridorKnown ? documentsForCorridor(form.corridor) : [];

  return (
    <div className="space-y-4 rounded-2xl border border-gold-300 bg-gold-100/40 p-6 shadow-card sm:p-7 lg:col-span-2">
      <h2 className="font-display text-2xl font-bold text-navy-900">
        Before you run the check
      </h2>
      <p className="text-sm leading-relaxed text-slate-600">
        This is only guidance — it never stops you running the check.
      </p>

      {/* (a) What is still missing */}
      {missing.length === 0 ? (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-900">
          <CheckMark />
          Everything is filled in — run the check.
        </p>
      ) : (
        <div>
          <p className="font-bold text-navy-900">
            Still missing: {missing.length} field
            {missing.length === 1 ? "" : "s"}
          </p>
          <ul className="mt-2 space-y-2">
            {missing.map((f) => (
              <li key={f.label} className="text-sm leading-relaxed text-slate-700">
                <span className="font-bold text-navy-900">{f.label}</span>
                {" — "}
                {f.why}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* (b) Quantity times unit price, against the declared value */}
      {maths !== null &&
        (maths.matches ? (
          <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
            <CheckMark />
            Adds up — {maths.quantity} × {maths.unitPrice} ={" "}
            {maths.expected.toLocaleString("en-US")}.
          </p>
        ) : (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold leading-relaxed text-amber-900">
            {maths.quantity} × {maths.unitPrice} ={" "}
            {maths.expected.toLocaleString("en-US")}, but you wrote{" "}
            {maths.declared.toLocaleString("en-US")}. Check the numbers.
          </p>
        ))}

      {/* (d) Do the two exporter names agree? */}
      {names.state === "mismatch" && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold leading-relaxed text-amber-900">
          The names do not match yet — the invoice says &ldquo;
          {names.invoice}&rdquo; and the packing list says &ldquo;
          {names.packing}&rdquo;.
        </p>
      )}
      {names.state === "match" && (
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
          <CheckMark />
          Names match.
        </p>
      )}

      {/* (c) The papers for this route, before the check runs */}
      {!corridorKnown ? (
        <p className="text-sm text-slate-600">
          Pick a corridor to see the papers it needs.
        </p>
      ) : (
        <div>
          <p className="font-bold text-navy-900">
            {corridorLabel(corridor)} needs {docs.length} papers
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Have these ready before you run the check.
          </p>
          <button
            type="button"
            onClick={() => setPapersOpen((o) => !o)}
            aria-expanded={papersOpen}
            className="mt-2 text-sm font-semibold text-gold-700 underline"
          >
            {papersOpen ? "Hide the papers ↑" : "See the papers ↓"}
          </button>
          {papersOpen && (
            <ol className="mt-3 space-y-1.5">
              {docs.map((doc, i) => (
                <li key={doc.id} className="text-sm leading-relaxed text-slate-700">
                  <span className="mr-2 text-slate-400">{i + 1}.</span>
                  <span className="font-semibold text-navy-900">{doc.name}</span>
                  {doc.appliesTo && (
                    <span className="ml-2 text-xs font-bold uppercase tracking-wide text-gold-700">
                      {doc.appliesTo}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
