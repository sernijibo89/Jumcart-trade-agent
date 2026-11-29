import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import CorridorCard from "@/components/CorridorCard";
import { CORRIDORS, AGRO_HS_CODES } from "@/lib/corridors";

const PAINS = [
  {
    title: "Goods stuck at the port",
    text: "One wrong code or one name that does not match, and your goods sit at the port while the days pass.",
  },
  {
    title: "Days lost, money lost",
    text: "Every extra day at the port can mean storage fees and demurrage — money you did not plan to spend.",
  },
  {
    title: "Buyers walk away",
    text: "A buyer who waits too long finds another seller. A late shipment can cost you the customer, not just the week.",
  },
  {
    title: "Small exporters give up",
    text: "Big firms have staff who know the paperwork. A small exporter often has no one to ask — so the trade never happens.",
  },
];

const NUMBERS = [
  {
    big: "70%+",
    text: "of African exporters say incorrect or incomplete documents are a main reason their shipments are delayed (ITC report, 2022).",
  },
  {
    big: "1.4bn",
    text: "people live in the AfCFTA market — one trade area across Africa, with paperwork as the wall in front of it.",
  },
  {
    big: "$3tn+",
    text: "combined GDP of the AfCFTA market. The buyers are there. The paperwork is what stops small exporters reaching them.",
  },
];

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
    q: "Do you file my goods for me?",
    a: "No. Jumcart Trade only checks the paperwork. Your licensed broker always files the pack. That keeps you safe and keeps the broker in charge.",
  },
  {
    q: "What if the check says fix?",
    a: "Fix it before you file. The report tells you exactly what is wrong in plain words — for example, the names on the two documents do not match. Fix it, run the check again, and take the clean report to your broker.",
  },
  {
    q: "Which countries can I check today?",
    a: "Nigeria to Ghana is live now. Nigeria to Kenya, Nigeria to South Africa, Ghana to Nigeria, and Kenya to Uganda are opening soon — you can already run a check on them, using the same rules, and join the waitlist for the corridor you want.",
  },
  {
    q: "Do you keep my documents?",
    a: "No. The demo only reads the lines you paste into the form. We do not store your invoice or packing list, and nothing is filed. Your broker keeps your real documents.",
  },
  {
    q: "Which countries first?",
    a: "Nigeria to Ghana, for food and farm goods first. Nigeria to Kenya, Nigeria to South Africa, Ghana to Nigeria, and Kenya to Uganda open next, as brokers join the waitlist and ask for them.",
  },
  {
    q: "Who pays for this?",
    a: "Licensed customs brokers and freight forwarders pay per cleared shipment. Exporters pay per shipment after that. There is no charge to try the demo check.",
  },
  {
    q: "What if the check finds a problem?",
    a: "It tells you exactly what to fix, in plain words — for example, the names on the two documents do not match. Fix it, run the check again, and take the clean report to your broker.",
  },
  {
    q: "Do you store my shipment details?",
    a: "The demo check is used only to produce your report. We do not sell your details to anyone. Read the Privacy page for the full note.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-navy-600/40 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
            Nigeria → Ghana live · 4 more corridors opening soon
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl font-bold leading-[1.08] sm:text-6xl">
            Good goods. Stuck at the border?{" "}
            <span className="text-gold-400">We fix the paperwork.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            Jumcart Trade reads your invoice and packing list, checks the codes
            and the trade rules, and tells you in plain words what is right and
            what to fix — before your goods reach the port.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/check"
              className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-lift transition hover:bg-gold-400"
            >
              Check my paperwork — free demo
            </Link>
            <Link
              href="#waitlist"
              className="rounded-full border border-white/40 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Join the broker waitlist
            </Link>
          </div>
          <p className="mt-8 text-sm text-slate-400">
            More than 70% of African exporters say bad paperwork is a main
            reason their goods are delayed (ITC, 2022).
          </p>
        </div>
      </section>

      {/* Honest live status */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-4 text-sm font-medium text-slate-700">
          <span>
            <span className="font-bold text-emerald-700">● Rules check: live.</span>
          </span>
          <span>
            <span className="font-bold text-gold-700">● AI check: off</span> until
            keys are set.
          </span>
          <span>
            <span className="font-bold text-gold-700">● Waitlist: email only</span>{" "}
            until the database is connected.
          </span>
        </div>
      </section>

      {/* The pain */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="gold-rule" />
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
          The pain
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          The goods are ready. The paperwork is not.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Every week, good African goods lose days — and buyers — to paperwork
          mistakes that a two-minute check would have caught.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PAINS.map((pain) => (
            <div
              key={pain.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:shadow-lift"
            >
              <h3 className="text-lg font-bold text-navy-900">{pain.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{pain.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Numbers band */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-3">
          {NUMBERS.map((item) => (
            <div key={item.big}>
              <p className="font-display text-5xl font-bold text-gold-400">
                {item.big}
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
        <div className="gold-rule" />
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
          The solution
        </p>
        <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Three steps. No jargon.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          No new software to learn. No long forms. A plain-word answer before
          your goods move.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.n}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card transition hover:shadow-lift"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-500 font-display text-xl font-bold text-navy-950">
                {step.n}
              </span>
              <h3 className="mt-5 text-xl font-bold text-navy-900">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/check"
            className="inline-block rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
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
      </section>

      {/* Video — coming soon */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <div className="gold-rule" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
            Watch
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
            See a stuck file get fixed
          </h2>
          <div className="mt-10 flex min-h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-card">
            <p className="font-display text-2xl font-bold text-navy-900">
              Watch: how a stuck file gets fixed — 60 seconds
            </p>
            <p className="mt-3 max-w-md text-lg text-slate-600">
              A short video is coming soon. Until then, try the free demo check
              — it takes about two minutes.
            </p>
            <Link
              href="/check"
              className="mt-6 inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
            >
              Try the demo check
            </Link>
          </div>
        </div>
      </section>

      {/* Two doors — broker and exporter */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <div className="gold-rule" />
          <h2 className="mt-4 font-display text-4xl font-bold text-navy-900">
            Which door are you?
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Both doors lead to the same free demo check. Pick the one that
            sounds like you.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h3 className="text-xl font-bold text-navy-900">I am a broker</h3>
              <p className="mt-3 leading-relaxed text-slate-600">
                Check a file before you file it. Fewer rejected packs means
                faster clearance, happier clients, and more shipments through
                your hands. You pay per cleared shipment.
              </p>
              <Link
                href="/check"
                className="mt-6 inline-block rounded-full bg-navy-900 px-6 py-3 font-semibold text-white shadow-card transition hover:bg-navy-800"
              >
                Check a file as a broker →
              </Link>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h3 className="text-xl font-bold text-navy-900">
                I am an exporter
              </h3>
              <p className="mt-3 leading-relaxed text-slate-600">
                Check your pack before your broker files it. One clean check
                before the goods move can save you days at the port. You pay
                per shipment after that.
              </p>
              <Link
                href="/check"
                className="mt-6 inline-block rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
              >
                Check my pack as an exporter →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Corridors */}
      <section id="corridors" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
        <div className="gold-rule" />
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
          Corridors
        </p>
        <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Five corridors. One live today.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          We start where we can do the best job: one route live, four more
          opening soon. Every corridor covers food and farm goods, and every
          card below shows the documents you need — print the list and tick
          each one off with your broker.
        </p>

        <div className="mt-10 grid gap-6">
          {CORRIDORS.map((corridor) => (
            <CorridorCard key={corridor.id} corridor={corridor} />
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 p-7 shadow-card">
          <h3 className="text-xl font-bold text-navy-900">
            All farm-goods codes we know
          </h3>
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
            More corridors open as brokers join the waitlist and ask for them.
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-navy-950 text-white">
        <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
          <div className="gold-rule" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
            Pricing
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            Pay only when a shipment clears.
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-7">
              <p className="font-display text-3xl font-bold text-gold-400">
                Per shipment
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">
                Brokers pay per cleared shipment. Exporters pay per shipment
                after that. If nothing clears, you pay nothing.
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-7">
              <p className="font-display text-3xl font-bold text-gold-400">
                No monthly fee
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">
                There is no monthly charge and no charge to try the demo check.
                You only pay for shipments that move.
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-7">
              <p className="font-display text-3xl font-bold text-gold-400">
                No setup fee
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">
                The price per shipment is agreed with your broker. Write to us
                and we will agree it with you in plain words, before you pay
                anything.
              </p>
            </div>
          </div>
          <p className="mt-8 text-sm text-slate-400">
            The demo check on this site is free. It checks your paperwork and
            gives you a report — it files nothing.
          </p>
        </div>
      </section>

      {/* Trust */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="gold-rule" />
        <h2 className="mt-4 font-display text-4xl font-bold text-navy-900">
          Built to be safe
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-7 shadow-card">
            <h3 className="text-xl font-bold text-navy-900">We never file for you</h3>
            <p className="mt-3 leading-relaxed text-slate-600">
              Jumcart Trade never submits anything to customs. Your licensed
              broker files every pack.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-7 shadow-card">
            <h3 className="text-xl font-bold text-navy-900">
              A human checks every file
            </h3>
            <p className="mt-3 leading-relaxed text-slate-600">
              The check flags what needs a human look. Your broker makes the
              final call — not the software.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-7 shadow-card">
            <h3 className="text-xl font-bold text-navy-900">
              Plain words, no guessing
            </h3>
            <p className="mt-3 leading-relaxed text-slate-600">
              The check only reads what you paste. It never invents a value, a
              code, or a name. If something is missing, it says so.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <div className="gold-rule" />
          <h2 className="mt-4 font-display text-4xl font-bold text-navy-900">
            Common questions
          </h2>
          <div className="mt-10 space-y-4">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
              >
                <summary className="cursor-pointer text-lg font-bold text-navy-900">
                  {faq.q}
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="gold-rule mx-auto" />
          <h2 className="mt-4 font-display text-4xl font-bold text-navy-900">
            Talk to us
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Questions about a check, a corridor, or the waitlist? Write to us —
            a person reads every email.
          </p>
          <a
            href="mailto:enquiry@jumcart.com"
            className="mt-8 inline-block rounded-full bg-gold-500 px-8 py-4 text-lg font-semibold text-navy-950 shadow-lift transition hover:bg-gold-400"
          >
            enquiry@jumcart.com
          </a>
          <p className="mt-6 text-sm text-slate-500">
            Jumcart is part of P. Gonze Consultancy.
          </p>
        </div>
      </section>

      {/* Waitlist */}
      <section id="waitlist" className="bg-slate-50">
        <div className="mx-auto max-w-2xl px-4 py-20">
          <h2 className="text-center font-display text-4xl font-bold text-navy-900">
            Join the broker waitlist
          </h2>
          <p className="mt-3 text-center text-lg text-slate-600">
            We open new corridors as brokers ask for them. Leave your details
            and we will write to you when your corridor opens.
          </p>
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
            <WaitlistForm />
          </div>
        </div>
      </section>
    </div>
  );
}
