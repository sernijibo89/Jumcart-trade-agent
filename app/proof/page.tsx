import Link from "next/link";

// The 7 checks, in the checker's own order. Each line is plain words
// for what the check in lib/checks.ts does.
const CHECKS = [
  {
    title: "All key fields filled in",
    text: "Every box on the form must be filled. If a line is missing, the check stops and says which one.",
  },
  {
    title: "HS code",
    text: "The code must be a real code for food or farm goods, and it must fit the goods and the route.",
  },
  {
    title: "Origin rules (AfCFTA, ECOWAS ETLS or EAC)",
    text: "The goods must come from a country in the trade deal for your route. If not, they do not get the low duty.",
  },
  {
    title: "Names match on both documents",
    text: "The exporter name on the invoice and on the packing list must be exactly the same.",
  },
  {
    title: "Value and quantity add up",
    text: "Unit price times quantity must equal the declared value. If the numbers do not match, one of them is wrong.",
  },
  {
    title: "Currency",
    text: "The currency must be a normal one for the route, and the same on both documents.",
  },
  {
    title: "Documents for the route",
    text: "Each route needs its own list of papers. The checker lists them, and your broker ticks each one off before filing.",
  },
];

export default function ProofPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Proof it works
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Everything below is real. No made-up numbers.
        </p>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            The 7 checks
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Every check runs the same 7 checks. Each one gives a plain answer:
            pass, needs a look, or fix first.
          </p>
          <ol className="mt-6 space-y-4">
            {CHECKS.map((c, i) => (
              <li
                key={c.title}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-base font-bold text-navy-950">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold text-navy-900">{c.title}</h3>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    {c.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            See a real report
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            One page, from the demo check — a groundnuts file with real
            mistakes in it. This is what your report looks like.
          </p>
          <a
            href="/api/sample-report"
            className="mt-5 inline-block rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
          >
            See a sample report — PDF ↓
          </a>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            How a cleared pack is confirmed
          </h2>
          <ol className="mt-6 space-y-4">
            <li className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-base font-bold text-navy-950">
                1
              </span>
              <p className="leading-relaxed text-slate-600">
                The checker runs the 7 checks and gives a plain-words report.
              </p>
            </li>
            <li className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-base font-bold text-navy-950">
                2
              </span>
              <p className="leading-relaxed text-slate-600">
                You fix what it flags. Your broker does a final look and
                files the clean pack.
              </p>
            </li>
            <li className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-base font-bold text-navy-950">
                3
              </span>
              <p className="leading-relaxed text-slate-600">
                Your broker confirms it cleared. Only then is the pack counted
                as cleared.
              </p>
            </li>
          </ol>
        </section>

        <div className="mt-12">
          <Link
            href="/check"
            className="inline-block rounded-full bg-gold-500 px-8 py-4 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Run your own check →
          </Link>
        </div>
      </main>
    </div>
  );
}
