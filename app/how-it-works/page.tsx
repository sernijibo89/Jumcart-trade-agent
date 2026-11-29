import Link from "next/link";
import HowItWorksDiagram from "@/components/HowItWorksDiagram";

// A real result from the demo check: the broken groundnuts file.
// Verdict and counts are what the checker returns; the three findings
// below are the checker's own plain words for that file.
const SAMPLE_FINDINGS = [
  {
    badge: "flag",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    check: "HS code",
    text: "HS code 999999 does not look like a food or farm good. If these goods are food or farm goods, the code may be wrong. Ask your broker to check it.",
  },
  {
    badge: "fix",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
    check: "Names match on both documents",
    text: "The invoice says \u201cGreen Harvest Agro Ltd\u201d but the packing list says \u201cGreen Harvest Trading Co\u201d. The names must match exactly, or customs will hold the goods. Fix one of the documents.",
  },
  {
    badge: "flag",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    check: "Value and quantity add up",
    text: "Unit price times quantity is 20,000, but the declared value is 12,500. One of the three numbers is wrong. Check them with your broker.",
  },
];

const NEVER_DO = [
  {
    title: "We never file your goods",
    text: "Nothing is ever sent to customs by us. Your broker files every pack.",
  },
  {
    title: "We never invent values",
    text: "The check only reads what you paste. If a number is missing or wrong, it says so.",
  },
  {
    title: "We never keep your documents",
    text: "The demo reads the lines you paste and nothing more. We do not store your invoice or packing list.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          How it works
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          One picture. Five steps. No jargon, no long forms, and nothing filed
          without your broker.
        </p>

        <div className="mt-10">
          <HowItWorksDiagram />
        </div>

        {/* A real result */}
        <section className="mt-16">
          <div className="gold-rule" />
          <h2 className="mt-4 font-display text-3xl font-bold text-navy-900">
            What a result looks like
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            A real check from the demo: dried groundnuts, Nigeria to Ghana.
            The file had three mistakes — the checker caught all three.
          </p>
          <div className="mt-8 rounded-2xl bg-navy-950 px-6 py-6 text-white shadow-lift sm:px-8">
            <h3 className="font-display text-2xl font-bold">
              Fix first — do not file this pack yet
            </h3>
            <p className="mt-2 text-slate-300">
              2 pass · 4 flag · 1 fix
            </p>
          </div>
          <div className="mt-6 space-y-4">
            {SAMPLE_FINDINGS.map((f) => (
              <div
                key={f.check}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${f.badgeClass}`}
                  >
                    {f.badge}
                  </span>
                  <h3 className="font-bold text-navy-900">{f.check}</h3>
                </div>
                <p className="mt-2 leading-relaxed text-slate-600">{f.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-slate-500">
            The full report shows all 7 checks. Fix the mistakes, run the
            check again, and take the clean report to your broker.
          </p>
        </section>

        {/* What we never do */}
        <section className="mt-16">
          <div className="rounded-2xl bg-navy-950 px-6 py-8 text-white shadow-lift sm:px-10">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              What we never do
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {NEVER_DO.map((item) => (
                <div key={item.title}>
                  <p className="font-bold text-gold-400">✕ {item.title}</p>
                  <p className="mt-2 leading-relaxed text-slate-300">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link
            href="/check"
            className="inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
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
      </main>
    </div>
  );
}
