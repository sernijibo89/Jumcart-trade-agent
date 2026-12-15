import Link from "next/link";

export const metadata = {
  title: "Terms of Service — Jumcart Trade",
  description:
    "Terms of Service for Jumcart Trade, in plain simple English. What the service is, what it does not do, and who runs it.",
};

const SECTIONS = [
  {
    title: "1. What Jumcart Trade is",
    body: "Jumcart Trade is a paperwork checker. You paste the key lines from an invoice and a packing list, and we check the HS code, the origin rules for your route (AfCFTA, ECOWAS ETLS or EAC), and whether the two documents agree. We give you a plain-word report that says pass, flag, or fix for each check. The demo on this site is free.",
  },
  {
    title: "2. We do not file your goods",
    body: "We never submit anything to customs, and we never file a pack for you. Your licensed broker always files the pack and makes the final call on every file. If our report and your broker disagree, your broker is right — always ask your broker.",
  },
  {
    title: "3. No promise that a shipment will clear",
    body: "Our check is a guide, not a promise. A clean report does not mean your goods will clear customs. Customs officers make the final decision, and rules can change. We are not liable if a shipment is delayed, held, or rejected, even after a clean report.",
  },
  {
    title: "4. The demo and your data",
    body: "The demo check is used only to produce your report. We do not keep your shipment details longer than we need to run the check, and we never sell them. Read the Privacy page for the full note.",
  },
  {
    title: "5. Paying",
    body: "Your first 5 demo checks are free. After that, $10 buys 1 check, $39 buys 5 checks, and brokers pay $49 per cleared shipment or $199 for a 30-day pass with unlimited checks (suggested prices). There is no setup fee. Per-shipment pricing has no monthly charge. The monthly pass is a 30-day pass you buy again to renew — it never renews itself. If a pack we pass is rejected for a paperwork error we should have caught, tell us within 14 days with the rejection note and we will recheck the corrected pack free; this does not cover customs discretion, missing originals, false data or rule changes. Buying is paused until checkout passes end-to-end testing. When buying opens, payment will be through a named secure checkout provider and prices will be agreed in plain words before you pay. A cleared shipment means the broker confirms customs release in writing; the $49 broker fee is then due under the agreed terms. The $199 pass is better value from about five cleared shipments in 30 days.",
  },
  {
    title: "6. QI and partner-led payment",
    body: "Paperwork checking comes first. Quality inspection (QI) verifies goods through an inspection partner. Shipment payment, when offered, is moved only by licensed payment partners. Jumcart Trade has no licence to hold or receive shipment money and will not ask you to send shipment funds to Jumcart. Partner terms, fees and release conditions must be agreed before QI or payment starts.",
  },
  {
    title: "7. Use the service fairly",
    body: "Do not use Jumcart Trade to break the law, to file false papers, or to trick customs. Do not try to break or misuse the site. If you do, we may stop your access.",
  },
  {
    title: "8. Who runs Jumcart Trade",
    body: "Jumcart Trade is run by P. Gonze Consultancy. Jumcart is part of P. Gonze Consultancy. If you have a question about these terms, write to enquiry@jumcart.com.",
  },
  {
    title: "9. Changes to these terms",
    body: "We may change these terms as the service grows. If we change them, we will update this page and change the date above.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Terms of Service
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Plain words. No small print tricks. Last updated: 15 December 2026.
        </p>
        <div className="mt-10 space-y-9">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-2xl font-bold text-navy-900">
                {section.title}
              </h2>
              <p className="mt-3 text-lg leading-relaxed text-slate-600">
                {section.body}
              </p>
            </section>
          ))}
        </div>
        <div className="mt-12 rounded-2xl border border-gold-200 bg-gold-100/60 p-6">
          <p className="leading-relaxed text-slate-700">
            Questions about these terms? Write to{" "}
            <a
              href="mailto:enquiry@jumcart.com"
              className="font-semibold text-gold-700 underline"
            >
              enquiry@jumcart.com
            </a>{" "}
            or go back to the{" "}
            <Link href="/" className="font-semibold text-gold-700 underline">
              home page
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
