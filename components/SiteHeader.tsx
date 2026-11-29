"use client";

import { useState } from "react";
import Link from "next/link";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/check", label: "Check paperwork" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/corridors", label: "Corridors" },
  { href: "/hs-lookup", label: "HS codes" },
  { href: "/pricing", label: "Pricing" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 font-display text-xl font-bold text-gold-400">
            J
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold text-navy-900">
              Jumcart Trade
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-gold-600">
              Paperwork, checked
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="text-slate-600 transition hover:text-navy-900"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/check"
            className="rounded-full bg-gold-500 px-5 py-2.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Try the demo check
          </Link>
        </nav>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-navy-900 lg:hidden"
        >
          <span className="text-2xl leading-none">{open ? "×" : "☰"}</span>
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <ul className="space-y-1">
            {LINKS.map((link) => (
              <li key={link.href + link.label}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 font-medium text-navy-900 transition hover:bg-gold-100/60"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/check"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-full bg-gold-500 px-5 py-3 text-center font-semibold text-navy-950"
              >
                Try the demo check
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
