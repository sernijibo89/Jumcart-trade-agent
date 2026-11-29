import Link from "next/link";

const MENU_LINKS = [
  { href: "/", label: "Home" },
  { href: "/check", label: "Check paperwork" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/corridors", label: "Corridors" },
  { href: "/hs-lookup", label: "HS codes" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
  { href: "/dashboard", label: "My dashboard" },
  { href: "/admin", label: "Admin" },
];

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy" },
];

export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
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
            Menu
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {MENU_LINKS.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className="transition hover:text-gold-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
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
            Questions about a check, a corridor, or the waitlist? Write to us —
            a person reads every email.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Jumcart Trade, part of P. Gonze Consultancy.</p>
          <p>All 5 corridors live now.</p>
        </div>
      </div>
    </footer>
  );
}
