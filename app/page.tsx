import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import CorridorCard from "@/components/CorridorCard";
import HowItWorksDiagram from "@/components/HowItWorksDiagram";
import LovedSection from "@/components/LovedSection";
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
    a: "All five corridors are live now: Nigeria to Ghana, Nigeria to Kenya, Nigeria to South Africa, Ghana to Nigeria, and Kenya to Uganda. Food and farm goods first, checked with the same 7 rules.",
  },
  {
    q: "Do you keep my documents?",
    a: "No. The demo only reads the lines you paste into the form. We do not store your invoice or packing list, and nothing is filed. Your broker keeps your real documents.",
  },
  {
    q: "Which countries first?",
    a: "All five are open now. We started with Nigeria to Ghana, and now all five run at once — so we can see where traders and brokers use it most.",
  },
  {
    q: "How many free checks do I get?",
    a: "5 free checks, no signup. After that, ₦15,000 buys 1 check, ₦56,000 buys 5 checks, or brokers pay ₦70,000 per cleared shipment. Pick a plan on the check page and you land on your dashboard, ready to check again.",
  },
  {
    q: "Who pays for this?",
    a: "Licensed customs brokers and freight forwarders pay per cleared shipment. Exporters pay per check after that. Your first 5 demo checks are free.",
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
            All 5 corridors live now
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
              Check my paperwork — 5 free checks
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

      {/* Live status */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-4 text-sm font-medium text-slate-700">
          <span>
            <span className="font-bold text-emerald-700">● Rules check: live.</span>
          </span>
          <span>
            <span className="font-bold text-emerald-700">● 5 corridors live.</span>
          </span>
          <span>
            <span className="font-bold text-emerald-700">
              ● 7 checks on every file.
            </span>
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

      {/* How it works — one picture */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
        <div className="gold-rule" />
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
          How it works
        </p>
        <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Five steps. One picture.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          From a stuck file to a pack your broker can file — in about two
          minutes.
        </p>
        <div className="mt-10">
          <HowItWorksDiagram />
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
        <p className="mt-6">
          <Link
            href="/how-it-works"
            className="font-semibold text-gold-700 underline"
          >
            See the full picture, with a real example →
          </Link>
        </p>
      </section>

      {/* Video */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <div className="gold-rule" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
            Watch
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
            See a stuck file get fixed
          </h2>
          <div className="mt-10 overflow-hidden rounded-2xl shadow-card">
            <iframe
              className="aspect-video w-full"
              src="https://www.youtube.com/embed/LbTog0bAyuw"
              title="Jumcart Trade — Paperwork, checked."
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <p className="mt-4 text-lg text-slate-600">
            Watch: how a stuck file gets fixed — 42 seconds. Then try it
            yourself — the free demo check takes about two minutes.
          </p>
          <Link
            href="/check"
            className="mt-6 inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Try the demo check
          </Link>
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
            Both doors lead to the same free demo — 5 free checks, no signup.
            Pick the one that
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
          Five corridors. All live now.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          All five routes are open at once, so we can see where traders and
          brokers use it most. Every corridor covers food and farm goods, and
          every card below shows the documents you need — print the list and
          tick each one off with your broker.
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
            Want a new route? Join the waitlist and tell us which corridor to
            open next.
          </p>
          <Link
            href="/corridors"
            className="mt-6 inline-block rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
          >
            See all corridors →
          </Link>
        </div>
      </section>

      {/* Where it's loved */}
      <LovedSection />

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
                Broker monthly
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">
                For busy brokers, ₦286,000 buys a 30-day pass with unlimited
                checks. It never renews itself — buy it again when you want
                another 30 days.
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
            Your first 5 demo checks on this site are free. After that, ₦15,000
            buys 1 check, ₦56,000 buys 5 — or brokers pay ₦70,000 per cleared
            shipment.
          </p>
          <Link
            href="/pricing"
            className="mt-6 inline-block rounded-full border border-white/40 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
          >
            See full pricing →
          </Link>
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
            All five corridors are live now. Want a new route? Leave your
            details and we will write to you when it opens.
          </p>
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
            <WaitlistForm />
          </div>
        </div>
      </section>
    </div>
  );
}
