// The five features — what Jumcart Trade does for you, in one
// short line each. These are features already built inside the
// product; the homepage shows them here so a visitor sees them at a
// glance. One small picture (a plain line icon, never emoji), one
// heading, one line — no crowded text. Each card links to the page
// where the feature lives.

import Link from "next/link";

const FEATURES = [
  {
    title: "The Fix",
    line: "We do not just check your papers. We fix them. A corrected invoice and packing list, ready to file.",
    href: "/check",
    label: "Try the check →",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <polyline points="9 15 11 17 15 13" />
      </svg>
    ),
  },
  {
    title: "The Passed Certificate",
    line: "One page that proves a pack has nothing to fix, with a link your buyer can open.",
    href: "/proof",
    label: "See what proof looks like →",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden
      >
        <circle cx="12" cy="8" r="7" />
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      </svg>
    ),
  },
  {
    title: "The papers for your route",
    line: "The exact papers each corridor needs, checked one by one — 59 papers, from official sources only.",
    href: "/corridors",
    label: "See the papers →",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    title: "Upload and read",
    line: "Snap a photo of your papers or drop in a PDF — the check reads them for you. No typing.",
    href: "/check",
    label: "Try the check →",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    title: "The Stuck Clock",
    line: "See what each stuck day costs you. Three stuck days burn about $375. One check is $10.",
    href: "/check",
    label: "Try the check →",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

export default function FeatureCards() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="gold-rule" />
      <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
        The features
      </p>
      <h2 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
        What Jumcart Trade does for you
      </h2>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Five things, built in. No long reading — each one does what it
        says.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <div
            key={feature.title}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-card transition hover:shadow-lift"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-gold-700">
              {feature.icon}
            </span>
            <h3 className="mt-5 text-xl font-bold text-navy-900">
              {feature.title}
            </h3>
            <p className="mt-2 flex-1 leading-relaxed text-slate-600">
              {feature.line}
            </p>
            <p className="mt-5">
              <Link
                href={feature.href}
                className="font-semibold text-gold-700 underline"
              >
                {feature.label}
              </Link>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
