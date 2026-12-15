import Link from "next/link";

export const metadata = {
  title: "Privacy — Jumcart Trade",
  description:
    "Privacy note for Jumcart Trade, in plain simple English. What we collect, what we use it for, and how to ask for deletion.",
};

const SECTIONS = [
  { title: "What we collect", body: "Account details you give us, shipment details you type or upload, check reports, API-key use, corridor requests, and basic device/browser data needed to run and protect the service. Uploads may be read with OCR/AI tools to fill the form; you must review extracted values before filing." },
  { title: "What we use it for", body: "To run checks, show reports, save your dashboard history, prevent abuse of free checks, answer support, improve corridor rules, and send service messages. We do not sell shipment details or use them for advertiser targeting." },
  { title: "Share links and WhatsApp", body: "A share link can contain report details. Anyone with the link may read it, so treat it like a private document. WhatsApp sharing sends the text you choose through WhatsApp; WhatsApp's own privacy terms then apply." },
  { title: "Processors and partners", body: "Hosting, database, email, OCR/AI, analytics/security and payment providers may process limited data only to provide their service. Quality inspection and shipment payment, when offered, are provided by partners; we will name the partner and ask before sharing shipment details for QI or payment. Jumcart has no licence to hold shipment money." },
  { title: "How long we keep it", body: "We keep account and report data while your account is active or as needed for support, security, tax and legal duties. Guest/demo data is kept only as long as needed to run, secure and improve the check. You may ask for deletion; some records may need to be kept where law requires." },
  { title: "Your choices", body: "Write to enquiry@jumcart.com to access, correct, export or delete your details, or to object to a use. Tell us the email you used. We will confirm what we did by email." },
  { title: "Who runs Jumcart Trade", body: "Jumcart Trade is part of P. Gonze Consultancy, Nigeria. Privacy questions: enquiry@jumcart.com." },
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
          Plain words. Last updated: 15 December 2026.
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
