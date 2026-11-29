import Link from "next/link";
import { Fragment } from "react";

// The seven checks the product actually runs, from lib/checks.ts.
// Names and plain-word detail only — no numbers here.
const CHECKS = [
  {
    name: "All fields filled in",
    detail: "No empty boxes. A broker cannot file a pack with empty fields.",
  },
  {
    name: "HS code",
    detail: "Is the code real, and is it a food or farm good?",
  },
  {
    name: "AfCFTA rules of origin",
    detail: "Do both countries count under AfCFTA for these goods?",
  },
  {
    name: "Names match",
    detail: "Is the exporter name the same on both papers?",
  },
  {
    name: "Value × quantity adds up",
    detail: "Does price times amount equal the total you wrote?",
  },
  {
    name: "Currency",
    detail: "Is it a normal money type for this route?",
  },
  {
    name: "Documents reminder",
    detail: "The 7 papers your broker must tick off before filing.",
  },
];

const NEVER_DO = [
  {
    title: "We never file your goods",
    text: "Your licensed broker files every pack. We only check.",
  },
  {
    title: "We never invent values",
    text: "If a value is missing, the check says so. It never makes one up.",
  },
  {
    title: "We never keep your documents",
    text: "The demo only reads the lines you paste. Nothing is stored.",
  },
];

function FlowArrow() {
  return (
    <div
      aria-hidden
      className="flex shrink-0 items-center justify-center py-2 lg:px-1 lg:py-0"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-lg font-bold text-navy-950 lg:hidden">
        ↓
      </span>
      <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-lg font-bold text-navy-950 lg:flex">
        →
      </span>
    </div>
  );
}

function StepNumber({ n }: { n: string }) {
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-500 font-display text-xl font-bold text-navy-950">
      {n}
    </span>
  );
}

export default function SolutionInfographic() {
  return (
    <div>
      <div className="gold-rule" />
      <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
        The solution
      </p>
      <h2 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
        Five steps from stuck file to filed pack.
      </h2>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Follow one file through the check. No new software to learn, no long
        forms — a plain-word answer before your goods move.
      </p>

      {/* Connected flow: left to right on desktop, top to bottom on a phone */}
      <div className="mt-12 flex flex-col items-stretch lg:flex-row">
        {/* Step 1 — Paste the details */}
        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <StepNumber n="1" />
          <h3 className="mt-5 text-xl font-bold text-navy-900">
            Paste the details
          </h3>
          <p className="mt-2 leading-relaxed text-slate-600">
            Copy the key lines from your invoice and packing list into the
            form. About two minutes.
          </p>
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
            Nothing is uploaded, and nothing is filed.
          </p>
        </div>

        <FlowArrow />

        {/* Step 2 — Seven checks run */}
        <div className="flex-[1.4] rounded-2xl border-2 border-gold-500 bg-white p-6 shadow-card">
          <StepNumber n="2" />
          <h3 className="mt-5 text-xl font-bold text-navy-900">
            Seven checks run
          </h3>
          <p className="mt-2 leading-relaxed text-slate-600">
            Every file goes through the same seven checks:
          </p>
          <ul className="mt-4 space-y-3">
            {CHECKS.map((check, i) => (
              <li key={check.name} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-gold-400">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-sm font-bold text-navy-900">
                    {check.name}
                  </span>
                  <span className="block text-sm leading-relaxed text-slate-600">
                    {check.detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <FlowArrow />

        {/* Step 3 — A plain-word report */}
        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <StepNumber n="3" />
          <h3 className="mt-5 text-xl font-bold text-navy-900">
            A plain-word report
          </h3>
          <p className="mt-2 leading-relaxed text-slate-600">
            Every check says <strong className="text-emerald-700">pass</strong>,{" "}
            <strong className="text-amber-700">flag</strong>, or{" "}
            <strong className="text-red-700">fix</strong>. The verdict sits at
            the top, in plain words.
          </p>
          <p className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-bold uppercase text-emerald-800">
              Pass
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
              Flag
            </span>
            <span className="rounded-full border border-red-200 bg-red-100 px-3 py-1 text-xs font-bold uppercase text-red-800">
              Fix
            </span>
          </p>
        </div>

        <FlowArrow />

        {/* Step 4 — Fix what is wrong */}
        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <StepNumber n="4" />
          <h3 className="mt-5 text-xl font-bold text-navy-900">
            Fix what is wrong
          </h3>
          <p className="mt-2 leading-relaxed text-slate-600">
            The report tells you exactly what to fix, in plain words — for
            example, the names on the two documents do not match.
          </p>
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
            Fix it, then run the check again.
          </p>
        </div>

        <FlowArrow />

        {/* Step 5 — Your broker files it */}
        <div className="flex-1 rounded-2xl border border-slate-200 bg-navy-900 p-6 text-white shadow-card">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-500 font-display text-xl font-bold text-navy-950">
            5
          </span>
          <h3 className="mt-5 text-xl font-bold">Your broker files it</h3>
          <p className="mt-2 leading-relaxed text-slate-300">
            Take the clean report to your licensed broker. The broker makes
            the final call and files the pack.
          </p>
          <p className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-gold-400">
            We never file anything.
          </p>
        </div>
      </div>

      {/* Sample verdict card — the real broken-file demo result */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="bg-navy-900 px-6 py-5 text-white sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            Sample result — groundnuts · Nigeria → Ghana
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold leading-snug sm:text-3xl">
            Fix first — do not file this pack yet.
          </h3>
          <p className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              2 pass
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              4 flag
            </span>
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
              1 fix
            </span>
          </p>
        </div>
        <div className="space-y-4 px-6 py-6 sm:px-8">
          <div className="flex gap-3">
            <span className="shrink-0 rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
              Flag
            </span>
            <p className="leading-relaxed text-slate-600">
              <strong className="text-navy-900">HS code.</strong> 999999 does
              not look like a food or farm good. If these goods are
              groundnuts, the code is wrong.
            </p>
          </div>
          <div className="flex gap-3">
            <span className="shrink-0 rounded-full border border-red-200 bg-red-100 px-3 py-1 text-xs font-bold uppercase text-red-800">
              Fix
            </span>
            <p className="leading-relaxed text-slate-600">
              <strong className="text-navy-900">Names match.</strong> The
              invoice says &ldquo;Green Harvest Agro Ltd&rdquo; but the
              packing list says &ldquo;Green Harvest Trading Co&rdquo;. The
              names must match exactly.
            </p>
          </div>
          <div className="flex gap-3">
            <span className="shrink-0 rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
              Flag
            </span>
            <p className="leading-relaxed text-slate-600">
              <strong className="text-navy-900">
                Value and quantity add up.
              </strong>{" "}
              0.80 times 25,000 is 20,000, but the declared value is 12,500.
              One of the three numbers is wrong.
            </p>
          </div>
          <p className="border-t border-slate-200 pt-4 text-sm text-slate-500">
            The full report shows all 7 checks. Download the sample report
            below to see it.
          </p>
        </div>
      </div>

      {/* What we never do */}
      <div className="mt-10 rounded-2xl bg-navy-950 px-6 py-8 text-white sm:px-8">
        <h3 className="font-display text-2xl font-bold">What we never do</h3>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {NEVER_DO.map((item) => (
            <div key={item.title} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-gold-500 text-lg font-bold text-gold-400">
                ✕
              </span>
              <span>
                <span className="block font-bold">{item.title}</span>
                <span className="mt-1 block leading-relaxed text-slate-300">
                  {item.text}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Buttons — kept as they were */}
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Link
          href="/check"
          className="inline-block rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
        >
          Try the free demo check →
        </Link>
        <a
          href="/api/sample-report"
          className="inline-block rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
        >
          See a sample report — PDF ↓
        </a>
      </div>
    </div>
  );
}
