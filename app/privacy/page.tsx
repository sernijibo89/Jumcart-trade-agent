import Link from "next/link";

export const metadata = {
  title: "Privacy — Jumcart Trade",
  description:
    "Privacy note for Jumcart Trade, in plain simple English. What we collect, what we use it for, and how to ask for deletion.",
};

const SECTIONS = [
  {
    title: "What we collect",
    body: "Two things only. First, the demo check: the invoice and packing-list details you paste, which we use only to produce your report. Second, the waitlist: your name, company, email address, and role (broker, exporter, or other), which you give us yourself.",
  },
  {
    title: "What we use it for",
    body: "The demo details are used only to run your check and show you the report. The waitlist details are used only to tell you when your corridor opens. We send one email when your corridor opens — no spam, no weekly letters.",
  },
  {
    title: "What we never do",
    body: "We never sell your details. We never share them with advertisers. We never use your shipment details to train a model or to show them to anyone else.",
  },
  {
    title: "How long we keep it",
    body: "We do not keep your demo shipment details longer than we need to run the check. We keep your waitlist details until your corridor opens, or until you ask us to delete them.",
  },
  {
    title: "How to ask for deletion",
    body: "Write to enquiry@jumcart.com from the email address you used, and ask us to delete your details. Tell us your name and the email address, and we will delete them and confirm by email.",
  },
  {
    title: "Who runs Jumcart Trade",
    body: "Jumcart Trade is run by P. Gonze Consultancy. Jumcart is part of P. Gonze Consultancy. Questions about privacy? Write to enquiry@jumcart.com.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Privacy
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Plain words. Last updated: 29 November 2026.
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
            To ask for deletion, or ask anything about your details, write to{" "}
            <a
              href="mailto:enquiry@jumcart.com"
              className="font-semibold text-gold-700 underline"
            >
              enquiry@jumcart.com
            </a>{" "}
            or read the{" "}
            <Link href="/terms" className="font-semibold text-gold-700 underline">
              Terms of Service
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
