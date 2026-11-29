"use client";

import { useRef } from "react";
import Link from "next/link";

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy" },
];

const EXPLORE_CARDS = [
  {
    number: "01",
    title: "Check your paperwork",
    line: "Run the 7 checks on one pack.",
    href: "/check",
  },
  {
    number: "02",
    title: "Bulk check for brokers",
    line: "Check up to 5 packs at once.",
    href: "/bulk",
  },
  {
    number: "03",
    title: "HS code lookup",
    line: "Find what any code means.",
    href: "/hs-lookup",
  },
  {
    number: "04",
    title: "Proof it works",
    line: "See a real report, no made-up numbers.",
    href: "/proof",
  },
  {
    number: "05",
    title: "Ask for a new corridor",
    line: "Tell us which route to open next.",
    href: "/request-corridor",
  },
  {
    number: "06",
    title: "All corridors",
    line: "Five routes, live now.",
    href: "/corridors",
  },
  {
    number: "07",
    title: "Pricing",
    line: "One check is $10.",
    href: "/pricing",
  },
];

export default function SiteFooter() {
  const year = new Date().getFullYear();
  const rowRef = useRef<HTMLDivElement | null>(null);

  function scrollRow(direction: 1 | -1) {
    rowRef.current?.scrollBy({ left: direction * 296, behavior: "smooth" });
  }

  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2">
        <div>
          <p className="font-display text-2xl font-bold text-white">
            Jumcart Trade
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">
            Paperwork checks for African exporters. Good goods should not get
            stuck at the border because of a wrong code or a name that does not
            match.
          </p>
          <p className="mt-4 text-sm font-semibold text-gold-400">
            Jumcart is part of P. Gonze Consultancy.
          </p>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-white">
            Legal &amp; contact
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-gold-300">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="mailto:enquiry@jumcart.com"
                className="font-semibold text-gold-300 transition hover:text-gold-200"
              >
                enquiry@jumcart.com
              </a>
            </li>
          </ul>
          <p className="mt-4 text-sm leading-relaxed">
            Questions about a check or a corridor? Write to us — a person
            reads every email.
          </p>
        </div>
      </div>

      {/* Explore strip — every page as a card. Drag on a phone, or tap
          the round arrows to move one card at a time. */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
            Explore
          </p>
          <div
            ref={rowRef}
            className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {EXPLORE_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="w-[260px] shrink-0 snap-start rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-gold-500/60 hover:bg-white/10 sm:w-[280px]"
              >
                <p className="font-mono text-sm font-bold text-gold-400">
                  {card.number}
                </p>
                <p className="mt-2 text-lg font-bold leading-snug text-white">
                  {card.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {card.line}
                </p>
                <p className="mt-4 text-sm font-semibold text-gold-300">
                  Open →
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollRow(-1)}
              aria-label="See earlier pages"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-xl leading-none text-gold-300 transition hover:border-gold-400 hover:text-gold-200"
            >
              ‹
            </button>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-400">
              Drag to explore
            </p>
            <button
              type="button"
              onClick={() => scrollRow(1)}
              aria-label="See more pages"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-xl leading-none text-gold-300 transition hover:border-gold-400 hover:text-gold-200"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Big wordmark band. */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center">
          <p className="font-display text-5xl font-bold leading-none text-white sm:text-6xl md:text-7xl">
            Jumcart <span className="text-gold-400">Trade</span>
          </p>
          <p className="mt-5 text-sm">
            <Link
              href="/terms"
              className="font-semibold text-gold-300 transition hover:text-gold-200"
            >
              Terms of Service
            </Link>
            <span className="mx-2 text-slate-500">|</span>
            <Link
              href="/privacy"
              className="font-semibold text-gold-300 transition hover:text-gold-200"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Jumcart Trade, part of P. Gonze Consultancy.</p>
          <p>
            All 5 corridors live now.{" "}
            <Link
              href="/admin"
              className="transition hover:text-gold-300"
            >
              Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
