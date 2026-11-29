import Link from "next/link";

const TIERS = [
  {
    name: "Free demo",
    who: "For anyone who wants to see it work",
    price: "Free",
    priceNote: "1 free check. No signup, no card.",
    points: [
      "Check one file, start to finish",
      "Plain-word report: pass, flag or fix",
      "No signup and no card",
    ],
    cta: "Try the free demo check",
    href: "/check",
    dark: false,
  },
  {
    name: "Exporter",
    who: "For exporters who sell goods abroad",
    price: "$5",
    priceNote: "per check. Suggested price.",
    points: [
      "Check every pack before your broker files it",
      "Plain-word report on every file",
      "Your checks saved in My checks on this device",
    ],
    cta: "Join the waitlist",
    href: "/#waitlist",
    dark: false,
  },
  {
    name: "Broker",
    who: "For licensed brokers and forwarders",
    price: "$25",
    priceNote: "per cleared shipment. No monthly fee, no setup fee. Suggested price.",
    points: [
      "Check every file before you file it",
      "Fewer rejected packs, faster clearance",
      "Pay only when a shipment clears",
    ],
    cta: "Join the waitlist",
    href: "/#waitlist",
    dark: true,
  },
];

const FAQS = [
  {
    q: "Can the price change?",
    a: "$5 per check and $25 per cleared shipment are suggested starting prices. A broker moving many shipments can agree a different price with us. There are no hidden fees and no monthly charge.",
  },
  {
    q: "Do I pay if the check says fix?",
    a: "No. The demo check is free to run. Paid checks are per check, and broker shipments are per cleared shipment — you only pay when a shipment clears. A file that needs a fix costs you nothing.",
  },
  {
    q: "Is there a monthly fee?",
    a: "No. There is no monthly fee and no setup fee on any tier. You pay per check or per cleared shipment, as agreed.",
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
          Start free. Pay only for the shipments that move. No monthly fee,
          no setup fee, no hidden charges.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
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
              <Link
                href={tier.href}
                className={`mt-8 inline-block rounded-full px-6 py-3 text-center font-semibold transition ${
                  tier.dark
                    ? "bg-gold-500 text-navy-950 hover:bg-gold-400"
                    : "bg-navy-900 text-white hover:bg-navy-800"
                }`}
              >
                {tier.cta} →
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-10 text-sm text-slate-500">
          These are suggested starting prices. Brokers moving many shipments
          can agree a different price with us.
        </p>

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
