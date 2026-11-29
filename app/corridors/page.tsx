import Link from "next/link";
import CorridorCard from "@/components/CorridorCard";
import { AGRO_HS_CODES, CORRIDORS } from "@/lib/corridors";

export default function CorridorsPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Corridors
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Five corridors. All live now. All five routes are open at once, so
          we can see where traders and brokers use it most. Every card shows
          the documents you need — tap any paper to see who issues it, what
          you need, and the official site to get it. Print the list and tick
          each one off with your broker.
        </p>

        <div className="mt-10 grid gap-6">
          {CORRIDORS.map((corridor) => (
            <CorridorCard key={corridor.id} corridor={corridor} />
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 p-7 shadow-card">
          <h2 className="text-xl font-bold text-navy-900">
            All farm-goods codes we know
          </h2>
          <p className="mt-2 text-slate-600">
            The check knows these codes. Use the full 6-digit code from your
            invoice — for example, groundnuts are 120242.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AGRO_HS_CODES.map((entry) => (
              <li
                key={entry.code}
                className="flex items-baseline gap-3 rounded-lg bg-slate-50 px-4 py-3"
              >
                <span className="font-mono text-sm font-bold text-navy-900">
                  {entry.code}
                </span>
                <span className="text-sm text-slate-600">{entry.description}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-slate-500">
            Want a new route? Write to us and tell us which corridor to open
            next.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/check"
            className="inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Check my paperwork →
          </Link>
          <Link
            href="/request-corridor"
            className="inline-block rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
          >
            Ask for a new corridor →
          </Link>
        </div>
      </main>
    </div>
  );
}
