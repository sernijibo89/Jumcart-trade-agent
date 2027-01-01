import Link from "next/link";
import { BUYING_ENABLED } from "@/lib/payments";

const TIERS = [
  {
    name: "Free demo",
    who: "For anyone who wants to see it work",
    price: "Free",
    priceNote: "5 free checks. No signup, no card.",
    points: [
      "Check five files, start to finish",
      "Plain-word report: pass, flag or fix",
      "No signup and no card",
    ],
    cta: "Try the free demo check",
    href: "/check",
    dark: false,
    free: true,
  },
  {
    name: "Single check",
    who: "For exporters with one file to check",
    price: "$10",
    priceNote: "for 1 check. Suggested price.",
    points: [
      "1 check for $10 — check one pack before your broker files it",
      "Plain-word report on the file",
      "Use it on any corridor, any time",
    ],
    cta: "Get 1 check — $10",
    href: "https://flutterwave.com/pay/jumcart-single-check",
    dark: false,
    free: false,
  },
  {
    name: "5-check pack",
    who: "For exporters who sell goods abroad",
    price: "$39",
    priceNote: "for 5 checks — $7.80 a check. Suggested price.",
    points: [
      "5 checks for $39 — check every pack before your broker files it",
      "Plain-word report on every file",
      "Your checks saved in My checks",
    ],
    cta: "Get 5 checks — $39",
    href: "https://flutterwave.com/pay/jumcart-5-checks",
    dark: false,
    free: false,
  },
  {
    name: "Broker",
    who: "For licensed brokers and forwarders",
    price: "$49",
    priceNote: "per cleared shipment. No setup fee. Suggested price.",
    points: [
      "Check every file before you file it",
      "Unlimited checks — pay only when a shipment clears",
      "Fewer rejected packs, faster clearance",
      "Our promise: if a pack we pass gets rejected for a paperwork error, your next shipment is free",
    ],
    cta: "Broker plan — $49",
    href: "https://flutterwave.com/pay/jumcart-broker-cleared",
    dark: true,
    free: false,
  },
  {
    name: "Broker monthly",
    who: "For brokers clearing about 5 or more shipments in 30 days",
    price: "$199",
    priceNote: "for a 30-day pass. 30-day pass, renew anytime. Suggested price.",
    points: [
      "Unlimited checks for 30 days",
      "A pass, not a subscription — it never renews itself",
      "Buy it again when you want another 30 days",
    ],
    cta: "Broker monthly — $199",
    href: "https://flutterwave.com/pay/jumcart-broker-30-day",
    dark: true,
    free: false,
  },
];

const FAQS = [
  {
    q: "Can the price change?",
    a: "$10 for 1 check, $39 for 5 checks, $49 per cleared shipment and $199 for a 30-day broker pass are suggested starting prices. A broker moving many shipments can agree a different price with us. There are no hidden fees.",
  },
  {
    q: "Do I pay if the check says fix?",
    a: "No. Your first 5 demo checks are free to run. A $10 single check or a $39 pack gives you checks, and broker shipments are per cleared shipment — you only pay when a shipment clears. A file that needs a fix costs you nothing.",
  },
  {
    q: "Is there a monthly fee?",
    a: "Only if you choose the broker monthly plan — $199 for a 30-day pass with unlimited checks. It is a pass you buy again to renew; it never renews itself. Per-shipment pricing has no monthly charge, and there is no setup fee on any tier.",
  },
  {
    q: "What happens when my 5 free checks are done?",
    a: "The check page will ask you to pick a plan — $10 for 1 check, $39 for 5 checks, $49 per cleared shipment, or the $199 monthly broker pass. You pay through secure checkout. Pick a plan on the check page and you land on your dashboard, ready to check again.",
  },
  {
    q: "What is the broker promise?",
    a: "If a pack we pass gets rejected for a paperwork error, your next shipment is free. Write to us, tell us what happened, and we will switch it on for you.",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Pricing
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Start free. Pay only for the shipments that move. No setup fee, no
          hidden charges.
        </p>

        <div className="mt-8 rounded-2xl border border-gold-200 bg-gold-100/60 p-6 shadow-card">
          <p className="text-lg font-bold leading-relaxed text-navy-900">
            A shipment stuck 3 days at Apapa burns about $375 in demurrage.
            One check is $10. A lost buyer costs the whole shipment.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Typical port charges — demurrage varies by port and shipping line.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col rounded-2xl border p-7 shadow-card ${
                tier.dark
                  ? "border-navy-900 bg-navy-950 text-white"
                  : "border-slate-200 bg-white"
              }`}
            >
              <h2 className="font-display text-2xl font-bold text-gold-500">
                {tier.name}
              </h2>
              <p
                className={`mt-1 text-sm ${
                  tier.dark ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {tier.who}
              </p>
              <p
                className={`mt-5 font-display text-3xl font-bold leading-tight ${
                  tier.dark ? "text-white" : "text-navy-900"
                }`}
              >
                {tier.price}
              </p>
              <p
                className={`mt-1 text-sm ${
                  tier.dark ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {tier.priceNote}
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {tier.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-bold text-gold-500">✓</span>
                    <span
                      className={tier.dark ? "text-slate-200" : "text-slate-700"}
                    >
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
              {/* Paid plans are unclickable until the payment backend
                  is wired (BUYING_ENABLED in lib/payments.ts). The
                  free demo is not a buy button, so it stays a link. */}
              {tier.free || BUYING_ENABLED ? (
                <div className="mt-8">
                  <Link
                    href={tier.href}
                    className={`inline-block w-full rounded-full px-6 py-3 text-center font-semibold transition ${
                      tier.dark
                        ? "bg-gold-500 text-navy-950 hover:bg-gold-400"
                        : "bg-navy-900 text-white hover:bg-navy-800"
                    }`}
                  >
                    {tier.cta} →
                  </Link>
                  {!tier.free && (
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        tier.dark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      Reminder: On Flutterwave, use the{" "}
                      <strong>exact email you used (or will use) to sign up</strong>{" "}
                      on Jumcart so your voucher links to <strong>My vouchers</strong>.
                    </p>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="Buying opens when the payment backend is ready."
                  className="mt-8 inline-block cursor-not-allowed rounded-full bg-slate-200 px-6 py-3 text-center font-semibold text-slate-500"
                >
                  {tier.cta}
                </button>
              )}
            </div>
          ))}
        </div>

        {!BUYING_ENABLED && (
          <p className="mt-6 rounded-xl border border-gold-200 bg-gold-100/60 px-5 py-4 font-semibold text-navy-900">
            Buying opens when the payment backend is ready.
          </p>
        )}

        <p className="mt-10 text-sm text-slate-500">
          These are suggested starting prices. Brokers moving many shipments
          can agree a different price with us.
        </p>

        <section className="mt-16 rounded-2xl border border-gold-200 bg-gold-100/60 p-6">
          <h2 className="font-display text-3xl font-bold text-navy-900">QI and partner-led payment</h2>
          <p className="mt-3 leading-relaxed text-slate-700">Paperwork first. Then, when offered: QI partners verify goods, quantity, packaging and seal; licensed payment partners move shipment money. Jumcart has no licence to hold or receive shipment money. Fees, partner name and release conditions are agreed before QI or payment starts. <Link href="/qi-payments" className="font-semibold text-gold-700 underline">See how it works →</Link></p>
          <p className="mt-3 leading-relaxed text-slate-700">Fix-it help: every failed check explains the fix in plain words. Upload invoice/packing-list photos or PDFs on the check page to auto-fill fields, review the extracted values, then recheck the corrected pack.</p>
        </section>
        <section className="mt-16">
          <h2 className="font-display text-3xl font-bold text-navy-900">
            Common questions
          </h2>
          <div className="mt-8 space-y-4">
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
        </section>

        <p className="mt-10 text-sm text-slate-500">
          Questions about price? Write to{" "}
          <a
            href="mailto:enquiry@jumcart.com"
            className="font-semibold text-gold-700 underline"
          >
            enquiry@jumcart.com
          </a>{" "}
          — a person reads every email.
        </p>
      </main>
    </div>
  );
}
