// The full detail for one corridor document: what it is, who issues it,
// what you need, how to get it, and the official site — shown when a
// trader taps a paper open, or answers "No" to having it.
"use client";

import type { CorridorDocumentDetail } from "@/lib/corridor-documents";

export default function DocumentDetail({ doc }: { doc: CorridorDocumentDetail }) {
  return (
    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
      <p>{doc.short}</p>

      <p className="mt-3">
        <span className="font-bold text-navy-900">Who issues it: </span>
        {doc.whoIssues}
      </p>

      {doc.officialUrl ? (
        <p className="mt-3">
          <span className="font-bold text-navy-900">Official site: </span>
          <a
            href={doc.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold-700 underline break-all"
          >
            {doc.officialLabel || doc.officialUrl} ↗
          </a>
        </p>
      ) : (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
          <span className="font-bold">No official application page could be confirmed. </span>
          {doc.officialNote}
        </p>
      )}
      {doc.officialUrl && doc.officialNote && (
        <p className="mt-2 text-slate-600">{doc.officialNote}</p>
      )}
      {doc.extraUrl && (
        <p className="mt-2">
          <span className="font-bold text-navy-900">Also: </span>
          <a
            href={doc.extraUrl.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold-700 underline break-all"
          >
            {doc.extraUrl.label} ↗
          </a>
        </p>
      )}

      {doc.costTime && (
        <p className="mt-3">
          <span className="font-bold text-navy-900">Cost and time: </span>
          {doc.costTime}
        </p>
      )}

      <p className="mt-3 font-bold text-navy-900">What you need:</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        {doc.requirements.map((req, i) => (
          <li key={i}>{req}</li>
        ))}
      </ul>

      <p className="mt-3 font-bold text-navy-900">How to get it:</p>
      <ol className="mt-1.5 list-decimal space-y-1 pl-5">
        {doc.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>

      {doc.note && (
        <p className="mt-3 rounded-lg border border-gold-200 bg-gold-100/60 px-3 py-2 text-slate-700">
          {doc.note}
        </p>
      )}
    </div>
  );
}
