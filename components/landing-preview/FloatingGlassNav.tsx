"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const TOOLS_LINKS = [
  { href: "/hs-lookup", label: "HS Code Lookup", desc: "4-digit HS headings in plain words" },
  { href: "/bulk", label: "Bulk Check", desc: "Check up to 5 packs at once" },
  { href: "/trust-report", label: "Trust Report", desc: "What is checked and what is not" },
  { href: "/docs", label: "API & Docs", desc: "Plug checks into your own system" },
];

export default function FloatingGlassNav() {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <div
        className={`mx-auto flex max-w-[1140px] items-center justify-between gap-4 rounded-full border px-5 py-2.5 backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? "border-slate-200/90 bg-white/90 text-[#0A1120] shadow-[0_14px_40px_-10px_rgba(10,17,32,0.16)]"
            : "border-slate-200/80 bg-white/80 text-[#0A1120] shadow-[0_8px_30px_-8px_rgba(10,17,32,0.1)]"
        }`}
      >
        {/* Left: Official Logo + Live Pill */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/preview-home"
            aria-label="Jumcart Trade home"
            className="flex h-10 w-[142px] shrink-0 items-center overflow-hidden rounded-xl bg-[#0A1120] shadow-sm ring-1 ring-[#0A1120]/10"
          >
            <img
              src="/images/jumcart-logo.jpg"
              alt="Jumcart Trade — Paperwork, checked."
              className="h-full w-full object-cover object-[50%_45%]"
            />
          </Link>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            5 Corridors Live
          </span>
        </div>

        {/* Center: Desktop Links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
          <a href="#how" className="transition hover:text-[#0A1120]">
            How it works
          </a>
          <a href="#corridors" className="transition hover:text-[#0A1120]">
            Corridors
          </a>
          <a href="#pricing" className="transition hover:text-[#0A1120]">
            Pricing
          </a>
          <div className="relative">
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              onBlur={() => setTimeout(() => setToolsOpen(false), 150)}
              className="inline-flex items-center gap-1 transition hover:text-[#0A1120]"
            >
              Tools
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            {toolsOpen && (
              <div className="absolute left-0 top-full mt-3 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_20px_50px_-12px_rgba(10,17,32,0.18)]">
                {TOOLS_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-xl px-3.5 py-2.5 transition hover:bg-slate-50"
                  >
                    <p className="text-sm font-semibold text-[#0A1120]">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right: Sign in + Primary CTA */}
        <div className="hidden items-center gap-2.5 sm:flex">
          <Link
            href="/signin"
            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-[#0A1120]"
          >
            Sign in
          </Link>
          <Link
            href="/check"
            className="rounded-full bg-[#0A1120] px-4 py-2 text-sm font-bold text-white shadow-[0_6px_20px_-4px_rgba(10,17,32,0.35)] transition hover:bg-[#13203B]"
          >
            Check Paperwork — 2 Free
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#0A1120] lg:hidden"
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-[1140px] rounded-2xl border border-slate-200 bg-white/95 p-4 text-[#0A1120] shadow-2xl backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1.5 text-sm font-medium">
            <a href="#how" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">
              How it works
            </a>
            <a href="#corridors" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">
              Corridors
            </a>
            <a href="#pricing" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">
              Pricing
            </a>
            <div className="my-1 border-t border-slate-100" />
            {TOOLS_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 sm:hidden">
              <Link
                href="/signin"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-center font-semibold"
              >
                Sign in
              </Link>
              <Link
                href="/check"
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-[#0A1120] px-4 py-2.5 text-center font-bold text-white"
              >
                Check Paperwork — 2 Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
