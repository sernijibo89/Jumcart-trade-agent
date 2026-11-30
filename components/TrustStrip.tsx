// "Why trust it" — a navy band after the five feature cards on the
// homepage. Three plain lines, all true today: every paper shows its
// official source, the checker never files for you, and the 7 checks
// are rules, not guesses. Small line icons, no images, no emoji.

const ITEMS = [
  {
    title: "Every paper shows its source",
    line: "59 papers, each linked to its official source.",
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
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  {
    title: "We never file for you",
    line: "The checker reads your papers. Your licensed broker files them.",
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
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
  {
    title: "No signup, 5 free checks",
    line: "The 7 checks are rules, not guesses.",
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
        <path d="M8 6h13" />
        <path d="M8 12h13" />
        <path d="M8 18h13" />
        <path d="M3 6h.01" />
        <path d="M3 12h.01" />
        <path d="M3 18h.01" />
      </svg>
    ),
  },
];

export default function TrustStrip() {
  return (
    <section className="bg-navy-900 text-white">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
          Why trust it
        </p>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {ITEMS.map((item) => (
            <div key={item.title}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-gold-400">
                {item.icon}
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">
                {item.title}
              </h3>
              <p className="mt-2 leading-relaxed text-slate-300">
                {item.line}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
