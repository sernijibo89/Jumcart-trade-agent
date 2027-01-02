import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import FloatingGlassNav from "@/components/landing-preview/FloatingGlassNav";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});
import HeroWorkbench from "@/components/landing-preview/HeroWorkbench";
import CorridorExplorer from "@/components/landing-preview/CorridorExplorer";
import LandingFaq from "@/components/landing-preview/LandingFaq";
import PreviewFooter from "@/components/landing-preview/PreviewFooter";
import {
  AnimatedMetric,
  ParallaxDrift,
  Reveal,
  ScrollProgressBar,
  ScrollToTopButton,
  TiltCard,
} from "@/components/landing-preview/MotionPrimitives";

const PAINS = [
  {
    tag: "01 · Border Hold",
    angle: -1.8,
    title: "Goods stuck at the port",
    text: "One wrong HS code or mismatched exporter name, and your shipment sits at the border while days pass.",
  },
  {
    tag: "02 · Demurrage",
    angle: 1.7,
    title: "Days lost, money lost",
    text: "Every extra day at port adds storage fees and demurrage charges you never budgeted for.",
  },
  {
    tag: "03 · Lost Buyer",
    angle: -1.5,
    title: "Buyers walk away",
    text: "A delayed shipment can cost you the customer relationship, not just a single week of transit.",
  },
  {
    tag: "04 · Complexity",
    angle: 1.9,
    title: "Small exporters give up",
    text: "Small teams rarely have in-house customs compliance staff, so profitable cross-border trade never moves.",
  },
];

const STEPS = [
  { num: "01", angle: -1.6, title: "Paste or Upload", desc: "Drop your invoice & packing list PDF or photo in ~2 mins." },
  { num: "02", angle: 1.5, title: "7 Checks Run", desc: "HS codes, totals, names & corridor origin rules verified." },
  { num: "03", angle: -1.7, title: "Plain-Word Report", desc: "Clear Pass, Needs a look, or Needs a fix breakdown." },
  { num: "04", angle: 1.6, title: "Fix Errors", desc: "Download your corrected ready-to-file pack PDF." },
  { num: "05", angle: -1.4, title: "Broker Files", desc: "Your licensed customs broker submits cleanly at port." },
];

export default function PreviewHomePage() {
  return (
    <div className={`min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#0A1120] ${jakarta.className}`}>
      <ScrollProgressBar />
      <FloatingGlassNav />

      {/* Section 1: Light Editorial Hero + Bridging Product Workbench */}
      <section
        className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9] pb-20 pt-28 sm:pt-36"
        style={{
          backgroundImage:
            "radial-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #ffffff, #f8fafc)",
          backgroundSize: "24px 24px, 100% 100%",
        }}
      >
        {/* Soft ambient gold & navy glows */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-[#E5A93C]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4">
          {/* Centered Outseta-style Hero Copy */}
          <Reveal className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#0A1120] shadow-sm backdrop-blur-sm sm:gap-2 sm:px-4 sm:text-[11px] sm:tracking-[0.16em]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#E5A93C]" />
              African Export Compliance · 5 Live Corridors
            </span>

            <h1 className="font-migra mt-6 text-4xl font-extrabold leading-[1.04] tracking-[-0.02em] text-[#0A1120] sm:text-6xl lg:text-[68px]">
              Paperwork checked.{" "}
              <span className="animate-gradient-text bg-gradient-to-r from-[#0A1120] via-[#C98B1E] to-[#0A1120] bg-clip-text text-transparent">
                Papers ready to file.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
              Verify your commercial invoice, packing list, HS codes, and
              corridor rules in plain words — before your goods reach the port.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/check"
                className="rounded-full bg-[#E5A93C] px-7 py-3.5 text-sm font-bold text-[#0A1120] shadow-[0_12px_30px_-6px_rgba(229,169,60,0.55)] transition hover:-translate-y-0.5 hover:bg-[#D4962A]"
              >
                Check my paperwork — 2 free →
              </Link>
              <a
                href="#watch"
                className="rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#0A1120] shadow-sm transition hover:-translate-y-0.5 hover:border-[#0A1120]"
              >
                Watch 51s demo
              </a>
            </div>

            <p className="mt-5 text-xs font-medium text-slate-500">
              ✓ 7 automated rule checks &nbsp;•&nbsp; ✓ 59 official sources &nbsp;•&nbsp; ✓ Your licensed broker always files
            </p>
          </Reveal>

          {/* Elevated Product Workbench bridging Hero → Next Section */}
          <ParallaxDrift speed={0.06} className="mt-12 sm:mt-14">
            <HeroWorkbench />
          </ParallaxDrift>
        </div>
      </section>

      {/* Section 2: Problem Cards & Animated Impact Metrics */}
      <section className="relative bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <div className="gold-rule" />
            <h2 className="font-migra mt-3 max-w-2xl text-3xl font-extrabold leading-tight text-[#0A1120] sm:text-4xl">
              The goods are ready. The paperwork is not.
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PAINS.map((p, idx) => (
              <Reveal key={p.title} delay={idx * 80}>
                <TiltCard angle={p.angle} className="rounded-3xl border border-slate-200/90 bg-white">
                  <div className="flex h-full flex-col justify-between p-7">
                    <div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C98B1E]">
                        {p.tag}
                      </span>
                      <h3 className="mt-3 text-lg font-extrabold text-[#0A1120]">{p.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{p.text}</p>
                    </div>
                    <p className="mt-5 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-400">
                      Caught automatically before dispatch
                    </p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>

          {/* Integrated Dark Navy Metrics Banner crossing into How It Works */}
          <ParallaxDrift speed={-0.04} className="mt-12">
            <div className="grid gap-8 rounded-3xl border border-white/10 bg-[#0A1120] p-8 text-white shadow-[0_25px_60px_-15px_rgba(10,17,32,0.35)] sm:grid-cols-3 sm:p-10">
              <div>
                <p className="font-display text-4xl font-bold text-[#E5A93C] sm:text-5xl">
                  <AnimatedMetric target={70} suffix="%+" />
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  of African exporters say bad paperwork is a main reason shipments are delayed (ITC, 2022).
                </p>
              </div>
              <div>
                <p className="font-display text-4xl font-bold text-[#E5A93C] sm:text-5xl">
                  <AnimatedMetric target={1.4} decimals={1} suffix="bn" />
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  people in the AfCFTA single market — held back mostly by border documentation friction.
                </p>
              </div>
              <div>
                <p className="font-display text-4xl font-bold text-[#E5A93C] sm:text-5xl">
                  <AnimatedMetric target={375} prefix="$" suffix="+" />
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  typical demurrage and storage cost avoided per 3 stuck days caught early.
                </p>
              </div>
            </div>
          </ParallaxDrift>
        </div>
      </section>

      {/* Section 3: How It Works + 51s Walkthrough */}
      <section id="how" className="scroll-mt-24 bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <div className="gold-rule" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-[#C98B1E]">
              How it works
            </p>
            <h2 className="font-migra mt-2 text-3xl font-extrabold text-[#0A1120] sm:text-4xl">
              From raw invoice to broker-ready in 5 steps
            </h2>
          </Reveal>

          <div className="relative mt-10">
            <div
              aria-hidden
              className="pointer-events-none absolute left-8 right-8 top-9 hidden h-0.5 bg-gradient-to-r from-slate-200 via-[#E5A93C] to-slate-200 lg:block"
            />
            <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {STEPS.map((s, idx) => (
                <Reveal key={s.num} delay={idx * 70}>
                  <TiltCard
                    angle={s.angle}
                    className="rounded-3xl border border-slate-200/90 bg-white hover:border-[#E5A93C]"
                  >
                    <div className="p-6">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1120] font-mono text-xs font-bold text-[#E5A93C] shadow-sm">
                        {s.num}
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-[#0A1120]">{s.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={120}>
            <div
              id="watch"
              className="mt-12 grid scroll-mt-24 items-center gap-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-15px_rgba(10,17,32,0.14)] lg:grid-cols-12 lg:p-7"
            >
              <div className="overflow-hidden rounded-2xl bg-[#0A1120] lg:col-span-8">
                <video
                  className="aspect-video w-full"
                  src="https://dl.dropboxusercontent.com/scl/fi/xg7ry9zsyta0w6rafsdj2/jumcart-launch.mp4?rlkey=6xtbc4jrk7jky56l88uih9xev"
                  poster="https://dl.dropboxusercontent.com/scl/fi/y6xkrmu02gfzyfppxfgmd/jumcart-launch-cover.jpg?rlkey=pocvetsojdil3c1hde23fzn0e"
                  title="Jumcart Trade — See a stuck file get fixed in 51 seconds"
                  controls
                  playsInline
                  preload="metadata"
                />
              </div>
              <div className="lg:col-span-4">
                <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0A1120]">
                  51-Second Walkthrough
                </span>
                <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0A1120]">
                  See a stuck file get fixed live
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Watch how Jumcart flags mismatched weights, explains the fix in plain words, and prepares a clean report your broker can file immediately.
                </p>
                <Link
                  href="/check"
                  className="mt-5 inline-block rounded-full bg-[#E5A93C] px-5 py-2.5 text-xs font-bold text-[#0A1120] shadow-sm transition hover:bg-[#D4962A]"
                >
                  Try it yourself — 2 free →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 4: Interactive Corridor Document Explorer */}
      <section id="corridors" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <div className="gold-rule" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-[#C98B1E]">
              Corridors
            </p>
            <h2 className="font-migra mt-2 text-3xl font-extrabold text-[#0A1120] sm:text-4xl">
              Five corridors. All live now.
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Select a trade route to inspect required border documents, official
              sources, and origin rules.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <CorridorExplorer />
          </Reveal>
        </div>
      </section>

      {/* Section 5: Outseta-style Bento Grid with Mini UI Previews */}
      <section className="bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <div className="gold-rule" />
            <h2 className="font-migra mt-3 text-3xl font-extrabold text-[#0A1120] sm:text-4xl">
              Built for accuracy and broker trust
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Every tool your export team needs between drafting an invoice and handing off to customs.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Card 1: The Fix */}
            <Reveal delay={0}>
              <TiltCard angle={-1.8} className="rounded-3xl border border-slate-200/90 bg-white">
                <div className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-5 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 font-mono text-xs">
                      <div className="flex items-center justify-between text-rose-600">
                        <span>Weight: 1,240 kg</span>
                        <span className="font-bold text-emerald-700">→ 1,200 kg</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-emerald-100">
                        <div className="h-1.5 w-full rounded-full bg-emerald-500" />
                      </div>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0A1120]">The Fix</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      Download a corrected invoice & packing list PDF highlighting every missing or mismatched field so your team fixes errors in minutes.
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            {/* Card 2: The Trust Report */}
            <Reveal delay={70}>
              <TiltCard angle={1.7} className="rounded-3xl border border-slate-200/90 bg-white">
                <div className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-5 flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50 px-3.5 py-3 text-xs">
                      <span className="truncate font-mono text-slate-500">jumcart.com/share/9f8a…</span>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        Revocable
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0A1120]">The Trust Report</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      Shareable, private verification link you can send to buyers and brokers in one click — and revoke anytime.
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            {/* Card 3: Upload & Read */}
            <Reveal delay={140}>
              <TiltCard angle={-1.5} className="rounded-3xl border border-slate-200/90 bg-white">
                <div className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3 text-xs text-slate-600">
                      <span className="rounded-md bg-[#0A1120] px-2 py-0.5 font-mono text-[10px] font-bold text-[#E5A93C]">
                        PDF / JPG
                      </span>
                      <span className="truncate">commercial_invoice_04.pdf</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0A1120]">Upload & Read</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      Drop a PDF or snap a photo of your paperwork — OCR extracts shipment totals, weights, and HS codes automatically.
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            {/* Card 4: 59 Official Sources */}
            <Reveal delay={60}>
              <TiltCard angle={1.8} className="rounded-3xl border border-slate-200/90 bg-white">
                <div className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-5 flex flex-wrap gap-1.5">
                      {["NEPC", "NAFDAC", "GRA", "KRA", "SARS"].map((agency) => (
                        <span
                          key={agency}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[10px] font-bold text-[#0A1120]"
                        >
                          {agency}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0A1120]">59 Official Sources</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      Every document requirement links directly to verified customs and trade agency portals across all 5 live corridors.
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            {/* Card 5: The Stuck Clock */}
            <Reveal delay={130}>
              <TiltCard angle={-1.6} className="rounded-3xl border border-slate-200/90 bg-white">
                <div className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-5 flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/80 px-3.5 py-3 text-xs">
                      <span className="font-semibold text-[#0A1120]">3 days saved at port</span>
                      <span className="font-mono font-bold text-[#C98B1E]">~$375 kept</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0A1120]">The Stuck Clock</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      See the real demurrage and storage cost of delayed clearance so you catch errors before goods ever leave.
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            {/* Card 6: Broker-Safe Boundary */}
            <Reveal delay={200}>
              <TiltCard angle={1.7} className="rounded-3xl border border-slate-200/90 bg-white">
                <div className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-5 flex items-center gap-2 rounded-2xl bg-[#0A1120] px-3.5 py-3 text-xs font-semibold text-white">
                      <span className="h-2 w-2 rounded-full bg-[#E5A93C]" />
                      <span className="truncate">Broker files · Zero fund holding</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0A1120]">Broker-Safe Boundary</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      Jumcart never files customs entries or holds funds. Your licensed customs broker always stays in full control.
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 6: Persona Split & Transparent Pricing */}
      <section id="pricing" className="scroll-mt-24 bg-[#0A1120] py-20 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <div className="gold-rule" />
            <h2 className="font-migra mt-3 text-3xl font-extrabold sm:text-4xl">
              Clear pricing, built for exporters and brokers
            </h2>
            <p className="mt-2 max-w-2xl text-slate-300">
              Start with 2 free demo checks. Pay only when you need more.
            </p>
          </Reveal>

          <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2">
            {/* Exporters */}
            <Reveal delay={40} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-[#E5A93C]/50 bg-[#13203B] p-8 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.5)] transition duration-300 hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#E5A93C]/20 px-3.5 py-1 text-xs font-bold text-[#E5A93C]">
                      For Exporters
                    </span>
                    <span className="font-mono text-xs text-slate-400">Pay per check</span>
                  </div>
                  <h3 className="mt-5 text-2xl font-extrabold leading-snug">
                    Check your pack before handing it to your broker
                  </h3>
                  <div className="mt-5 flex items-baseline gap-2 border-b border-white/10 pb-5">
                    <span className="text-4xl font-extrabold text-white">$10</span>
                    <span className="text-sm text-slate-300">/ single check · or $39 for 5 checks</span>
                  </div>
                  <ul className="mt-5 space-y-3 text-sm text-slate-200">
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-[#E5A93C]">✓</span>
                      <span><strong>$0</strong> for your first 2 demo checks</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-[#E5A93C]">✓</span>
                      <span><strong>$10</strong> for 1 single check on any corridor</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-[#E5A93C]">✓</span>
                      <span><strong>$39</strong> for a 5-check pack ($7.80 per check)</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-8 pt-2">
                  <Link
                    href="/check"
                    className="inline-flex w-full items-center justify-center rounded-full bg-[#E5A93C] px-6 py-3.5 text-sm font-bold text-[#0A1120] shadow-lg transition hover:bg-[#D4962A]"
                  >
                    Start 2 free checks →
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* Brokers */}
            <Reveal delay={120} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-white/15 bg-white/5 p-8 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.4)] transition duration-300 hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-slate-200">
                      For Licensed Brokers & Forwarders
                    </span>
                    <span className="font-mono text-xs text-slate-400">Unlimited checks</span>
                  </div>
                  <h3 className="mt-5 text-2xl font-extrabold leading-snug">
                    Fewer rejected packs, faster port clearance
                  </h3>
                  <div className="mt-5 flex items-baseline gap-2 border-b border-white/10 pb-5">
                    <span className="text-4xl font-extrabold text-white">$49</span>
                    <span className="text-sm text-slate-300">/ cleared shipment · or $199 30-day pass</span>
                  </div>
                  <ul className="mt-5 space-y-3 text-sm text-slate-200">
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-[#E5A93C]">✓</span>
                      <span><strong>$49</strong> per cleared shipment (pay only when it clears)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-[#E5A93C]">✓</span>
                      <span><strong>$199</strong> 30-day unlimited pass (non-renewing)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-bold text-[#E5A93C]">✓</span>
                      <span>Bulk check up to 5 packs at once with client workspace</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-8 pt-2">
                  <Link
                    href="/broker"
                    className="inline-flex w-full items-center justify-center rounded-full border border-white/30 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                  >
                    Open broker workspace →
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={160}>
            <div className="mt-8 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm sm:grid-cols-3">
              <div>
                <p className="font-bold text-white">Broker Workspace</p>
                <p className="mt-0.5 text-xs text-slate-400">Clients, shipments, and cleared status.</p>
              </div>
              <div>
                <p className="font-bold text-white">Partner QI & Payments</p>
                <p className="mt-0.5 text-xs text-slate-400">Paperwork first, then partner inspection & release.</p>
              </div>
              <div>
                <p className="font-bold text-white">WhatsApp-Ready Reports</p>
                <p className="mt-0.5 text-xs text-slate-400">Share private verification links in seconds.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 7: Deduplicated FAQ & Direct Support */}
      <section id="faq" className="bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-4xl px-4">
          <Reveal>
            <div className="gold-rule" />
            <h2 className="font-migra mt-3 text-3xl font-extrabold text-[#0A1120] sm:text-4xl">
              Common questions
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <LandingFaq />
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_34px_-12px_rgba(10,17,32,0.08)]">
              <div>
                <p className="font-bold text-[#0A1120]">
                  Questions about a corridor? A real person reads every email.
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Write to <a href="mailto:enquiry@jumcart.com" className="font-semibold underline">enquiry@jumcart.com</a> or reach out directly.
                </p>
              </div>
              <Link
                href="/contact"
                className="rounded-full bg-[#0A1120] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Talk to us →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <PreviewFooter />
      <ScrollToTopButton />
    </div>
  );
}
