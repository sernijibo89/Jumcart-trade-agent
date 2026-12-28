// The header menu — a simple list, one row per destination.
// One destination per card: a small line icon (never emoji, never
// a picture to download), a title, one short line. The same cards
// show on phone and on desktop: a full-screen navy overlay on a
// phone, a dropdown panel on a wide screen. Tapping a card goes
// there and closes the menu. Escape closes it too, and focus goes
// back to the button that opened it. The logo is the official
// artwork (SiteLogo, cropped with CSS); the sticky header and the
// gold "Try the demo check" button are unchanged.

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ReactNode } from "react";

type MenuCardItem = {
  href: string;
  title: string;
  line: string;
  icon: ReactNode;
};

function menuIcon(children: ReactNode) {
  return (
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
      {children}
    </svg>
  );
}

const BASE_MENU_CARDS: MenuCardItem[] = [
  {
    href: "/check",
    title: "Run a check",
    line: "Check your papers in minutes.",
    icon: menuIcon(
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <polyline points="9 15 11 17 15 13" />
      </>,
    ),
  },
  {
    href: "/corridors",
    title: "Corridors",
    line: "The 5 routes and the papers each one needs.",
    icon: menuIcon(
      <>
        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
        <line x1="8" y1="2" x2="8" y2="18" />
        <line x1="16" y1="6" x2="16" y2="22" />
      </>,
    ),
  },
  {
    href: "/pricing",
    title: "Pricing",
    line: "Free for 5 checks. $10 for one.",
    icon: menuIcon(
      <>
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
      </>,
    ),
  },
  {
    href: "/proof",
    title: "Proof",
    line: "What a passed pack looks like.",
    icon: menuIcon(
      <>
        <circle cx="12" cy="8" r="7" />
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      </>,
    ),
  },
  {
    href: "/docs",
    title: "Docs",
    line: "Plug the checks into your own system.",
    icon: menuIcon(
      <>
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </>,
    ),
  },
];

const SIGNIN_CARD: MenuCardItem = {
  href: "/signin",
  title: "Sign in",
  line: "Your checks, your plan, your money.",
  icon: menuIcon(
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </>,
  ),
};

const DASHBOARD_CARD: MenuCardItem = {
  href: "/dashboard",
  title: "My dashboard",
  line: "Your checks, your plan, your shared links.",
  icon: SIGNIN_CARD.icon,
};

const ADMIN_CARD: MenuCardItem = {
  href: "/admin",
  title: "Admin dashboard",
  line: "Overview, users, vouchers and messages.",
  icon: SIGNIN_CARD.icon,
};

const SIGNOUT_CARD: MenuCardItem = {
  href: "/api/auth/signout",
  title: "Log out",
  line: "Sign out of your account.",
  icon: menuIcon(
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>,
  ),
};

const LOGO_URL =
  "https://dl.dropboxusercontent.com/scl/fi/oodo5j66rj9x23gfyyavu/jumcart-trade-og-image.jpg?rlkey=3bm0te8ur09melwraccv7tm5j";

// The official logo is the artwork itself (the share picture, 1200×630),
// shown cropped with CSS to the wordmark band. Measured on the file:
// "Jumcart" runs rows 158–259, the gold "Trade", tagline and truck run
// rows ~224–450, and the dotted frame sits at the very top and bottom
// edges. The container is 160×44, so cover shows a 52% vertical slice;
// object-position 45% puts that slice at image rows ~135–465 — the
// whole wordmark and the truck, with a small margin, and the dotted
// frame cropped out. The navy container shows a navy chip while the
// image loads. No header text repeats the words — they are inside the
// artwork itself.
function SiteLogo() {
  return (
    <span className="flex h-11 w-[160px] items-center overflow-hidden rounded-lg bg-navy-900">
      <img
        src={LOGO_URL}
        alt="Jumcart Trade — Paperwork, checked."
        width={160}
        height={44}
        className="h-full w-full object-cover"
        style={{ objectPosition: "center 45%" }}
      />
    </span>
  );
}

const SMALL_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/hs-lookup", label: "HS codes" },
  { href: "/contact", label: "Contact" },
];

function MenuRow({
  card,
  onNavigate,
  dark = false,
  nativeNav = false,
}: {
  card: MenuCardItem;
  onNavigate: () => void;
  dark?: boolean;
  nativeNav?: boolean;
}) {
  const cls = dark
    ? "flex items-center gap-4 px-2 py-4 transition hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
    : "flex items-center gap-4 px-2 py-3.5 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500";
  const inner = (
    <>
      <span
        className={
          dark
            ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-gold-400"
            : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700"
        }
      >
        {card.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={
            dark
              ? "block text-base font-bold leading-snug text-white"
              : "block text-base font-bold leading-snug text-navy-900"
          }
        >
          {card.title}
        </span>
        <span
          className={
            dark
              ? "block text-sm leading-relaxed text-slate-300"
              : "block text-sm leading-relaxed text-slate-600"
          }
        >
          {card.line}
        </span>
      </span>
      <span aria-hidden className={dark ? "text-slate-400" : "text-slate-400"}>
        →
      </span>
    </>
  );
  return (
    <li>
      {nativeNav ? (
        <a href={card.href} onClick={onNavigate} className={cls}>
          {inner}
        </a>
      ) : (
        <Link href={card.href} onClick={onNavigate} className={cls}>
          {inner}
        </Link>
      )}
    </li>
  );
}


function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  function flip() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("jt-theme", next ? "dark" : "light");
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 text-lg text-navy-900 transition hover:border-gold-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
    >
      {dark ? "☀" : "☾"}
    </button>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<{ signedIn: boolean; role?: string } | null>(null);
  const desktopButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setSession({ signedIn: Boolean(d.signedIn), role: d.role }))
      .catch(() => {});
  }, [open]);

  const menuCards: MenuCardItem[] = session?.signedIn
    ? [
        ...BASE_MENU_CARDS,
        session.role === "admin" ? ADMIN_CARD : DASHBOARD_CARD,
        SIGNOUT_CARD,
      ]
    : [...BASE_MENU_CARDS, SIGNIN_CARD];

  function closeMenu(returnFocus: boolean) {
    setOpen(false);
    if (!returnFocus) return;
    const button =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023.5px)").matches
        ? mobileButtonRef.current
        : desktopButtonRef.current;
    button?.focus();
  }

  // Escape closes the menu, on phone and on desktop.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeMenu(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // closeMenu is stable enough here: it only reads refs and state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  // On a phone the menu covers the whole screen, so the page behind
  // it must not scroll while it is open. The desktop panel is small
  // and the page stays scrollable.
  useEffect(() => {
    if (!open) return;
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(max-width: 1023.5px)").matches
    ) {
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open ]);

  return (
    <>
      <div className="bg-[#0B1F3A] px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm"><span aria-hidden>🎄 ✨ </span>Merry Christmas and Happy New Year from Jumcart Trade — thank you for trusting us with your export papers.<span aria-hidden> ✨ 🎆</span></div>
      <header className="sticky top-0 z-50 border-b-2 border-gold-500 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Jumcart Trade — home"
          >
            <SiteLogo />
          </Link>

          <nav className="relative hidden items-center gap-3 lg:flex">
            <ThemeToggle />
            <button
              type="button"
              ref={desktopButtonRef}
              aria-expanded={open}
              aria-haspopup="true"
              aria-controls="site-menu-panel"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
            >
              Menu {open ? "×" : "☰"}
            </button>
            <Link
              href="/check"
              className="rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
            >
              Try the demo check
            </Link>

            {open && (
              <div
                id="site-menu-panel"
                className="absolute right-0 top-full z-50 mt-3 w-[min(92vw,420px)] rounded-2xl border border-slate-200 bg-white p-4 shadow-lift"
              >
                <ul className="divide-y divide-slate-100">
                  {menuCards.map((card) => (
                    <MenuRow
                      key={card.href}
                      card={card}
                      nativeNav={card.href === "/api/auth/signout"}
                      onNavigate={() => setOpen(false)}
                    />
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-slate-200 pt-3 text-sm">
                  {SMALL_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="font-medium text-slate-600 transition hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </nav>

          <span className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
          <button
            type="button"
            ref={mobileButtonRef}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-navy-900 lg:hidden"
          >
            <span className="text-2xl leading-none">{open ? "×" : "☰"}</span>
          </button>
          </span>
        </div>
      </header>

      {/* Desktop backdrop — a tap anywhere outside the panel closes
          it. It sits below the header so the Menu button still works. */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => closeMenu(false)}
          className="fixed inset-0 z-40 hidden bg-navy-950/30 lg:block"
        />
      )}

      {/* Phone menu — full screen, navy, white cards. The close
          button and Escape both close it. Tapping a card goes there
          and closes the menu. */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-navy-950 lg:hidden"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5"
              aria-label="Jumcart Trade — home"
            >
              <SiteLogo />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => closeMenu(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-500 text-2xl leading-none text-navy-950 transition hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
            >
              ×
            </button>
          </div>

          <div className="mx-auto w-full max-w-6xl flex-1 px-4 pb-4">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
              Menu
            </p>
            <ul className="mt-2 divide-y divide-white/10">
              {menuCards.map((card) => (
                <MenuRow
                  key={card.href}
                  card={card}
                  dark
                  nativeNav={card.href === "/api/auth/signout"}
                  onNavigate={() => setOpen(false)}
                />
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
              {SMALL_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="font-medium text-slate-300 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mx-auto w-full max-w-6xl px-4 pb-6">
            <Link
              href="/check"
              onClick={() => setOpen(false)}
              className="block rounded-full bg-gold-500 px-5 py-3.5 text-center font-semibold text-navy-950 transition hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
            >
              Try the demo check
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
