import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import { NIGERIA_GHANA } from "@/lib/corridors";

const STEPS = [
  {
    n: "1",
    title: "Paste the details",
    text: "Copy the key lines from your invoice and packing list into the form. It takes about two minutes.",
  },
  {
    n: "2",
    title: "Get a plain-word report",
    text: "We check the HS code, the AfCFTA origin rule, and whether the two documents agree. Every check says pass, flag, or fix — in plain English.",
  },
  {
    n: "3",
    title: "Your broker files it",
    text: "You take the report to your licensed broker. The broker makes the final call and files the pack. We never file anything for you.",
  },
];

const FAQS = [
  {
    q: "Do you file the papers for me?",
    a: "No. Jumcart Trade only checks the paperwork. Your licensed broker always files the pack. That keeps you safe and keeps the broker in charge.",
  },
  {
    q: "Who pays for this?",
    a: "Licensed customs brokers and freight forwarders pay per cleared shipment. Exporters pay per shipment after that. There is no charge to try the demo check.",
  },
  {
    q: "Which routes work today?",
    a: "Nigeria to Ghana, for food and farm goods first. More routes open as brokers join the waitlist and ask for them.",
  },
  {
    q: "What if the check finds a problem?",
    a: "It tells you exactly what to fix, in plain words — for example, the names on the two documents do not match. Fix it, run the check again, and take the clean report to your broker.",
  },
  {
    q: "Do you store my shipment details?",
    a: "The demo check is used only to produce your report. We do not sell your details to anyone.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-lg font-bold text-white">
              J
            </span>
            <span className="text-lg font-bold text-navy-900">Jumcart Trade</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="#how" className="hidden text-slate-600 hover:text-navy-900 sm:block">
              How it works
            </Link>
            <Link href="#corridor" className="hidden text-slate-600 hover:text-navy-900 sm:block">
              Corridor
            </Link>
            <Link href="#faq" className="hidden text-slate-600 hover:text-navy-900 sm:block">
              Questions
            </Link>
            <Link
              href="/check"
              className="rounded-lg bg-navy-900 px-4 py-2 text-white hover:bg-navy-800"
            >
              Try the demo check
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange-400">
            Nigeria → Ghana · Food and farm goods first
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Good goods. Stuck at the border? We fix the paperwork.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Jumcart Trade reads your invoice and packing list, checks the codes
            and the trade rules, and tells you in plain words what is right and
            what to fix — before your goods reach the port.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/check"
              className="rounded-lg bg-accent-500 px-6 py-3 font-semibold text-white hover:bg-accent-600"
            >
              Check my paperwork — free demo
            </Link>
            <Link
              href="#waitlist"
              className="rounded-lg border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10"
            >
              Join the broker waitlist
            </Link>
          </div>
          <p className="mt-6 text-sm text-slate-400">
            More than 70% of African exporters say bad paperwork is a main
            reason their goods are delayed (ITC, 2022). AfCFTA covers 1.4
            billion people.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold text-navy-900">How it works</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Three steps. No new software to learn. No jargon.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.n}
              className="rounded-xl border border-slate-200 p-6 shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500 text-lg font-bold text-white">
                {step.n}
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy-900">{step.title}</h3>
              <p className="mt-2 text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who pays */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold text-navy-900">Who pays</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-navy-900">
                Brokers and freight forwarders
              </h3>
              <p className="mt-2 text-slate-600">
                You pay per cleared shipment. Fewer rejected files means faster
                clearance, happier clients, and more shipments through your
                hands.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-navy-900">Exporters</h3>
              <p className="mt-2 text-slate-600">
                You pay per shipment after that. One clean check before the
                goods move can save you days at the port — and a rejected
                shipment costs far more than a check.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Corridor */}
      <section id="corridor" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold text-navy-900">First corridor: Nigeria → Ghana</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          We start where we can do the best job: one route, one kind of goods.
          {NIGERIA_GHANA.goodsFocus}.
        </p>
        <div className="mt-8 rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-navy-900">
            Documents you need on this route
          </h3>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {NIGERIA_GHANA.requiredDocuments.map((doc) => (
              <li key={doc} className="flex items-start gap-2 text-slate-700">
                <span className="mt-0.5 text-accent-500">✓</span>
                {doc}
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-600">
            {NIGERIA_GHANA.originRulePlain}
          </p>
        </div>
      </section>

      {/* Trust */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold">Built to be safe</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="font-bold text-orange-400">We never file for you</h3>
              <p className="mt-2 text-slate-300">
                Jumcart Trade never submits anything to customs. Your licensed
                broker files every pack.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-orange-400">A human checks every file</h3>
              <p className="mt-2 text-slate-300">
                The check flags what needs a human look. Your broker makes the
                final call — not the software.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-orange-400">Plain words, no guessing</h3>
              <p className="mt-2 text-slate-300">
                The check only reads what you paste. It never invents a value,
                a code, or a name. If something is missing, it says so.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold text-navy-900">Common questions</h2>
        <div className="mt-8 space-y-4">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="rounded-xl border border-slate-200 p-5 shadow-sm"
            >
              <summary className="cursor-pointer font-bold text-navy-900">
                {faq.q}
              </summary>
              <p className="mt-3 text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Waitlist */}
      <section id="waitlist" className="bg-slate-50">
        <div className="mx-auto max-w-2xl px-4 py-16">
          <h2 className="text-3xl font-bold text-navy-900">
            Join the broker waitlist
          </h2>
          <p className="mt-2 text-slate-600">
            We open new corridors as brokers ask for them. Leave your details
            and we will write to you when your corridor opens.
          </p>
          <div className="mt-8 rounded-xl bg-white border border-slate-200 p-6 shadow-sm">
            <WaitlistForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Jumcart Trade — paperwork checks for African exporters.</p>
          <p>First corridor: Nigeria → Ghana. More routes coming.</p>
        </div>
      </footer>
    </div>
  );
}
