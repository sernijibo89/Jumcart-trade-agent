import Link from "next/link";

// Legacy /share?d=... links are permanently disabled for customer privacy.
// Never decode or display ?d= query payloads.
export default function LegacySharePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="rounded-2xl border border-gold-300 bg-gold-100/60 p-6 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-700">
          Link format retired
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
          Old share links are no longer supported.
        </h1>
        <p className="mt-3 leading-relaxed text-slate-700">
          For your privacy and security, Jumcart Trade now uses expiring,
          revocable private report links instead of links that carry report
          details in the web address.
        </p>
        <p className="mt-3 leading-relaxed text-slate-700">
          <strong>What to do:</strong> Ask the exporter or broker to sign in to
          their Jumcart Trade dashboard or check results and generate a new
          secure share link for you.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-4">
        <Link
          href="/signin?next=/dashboard"
          className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
        >
          Sign in to create a new link →
        </Link>
        <Link
          href="/check"
          className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
        >
          Run a new check →
        </Link>
      </div>
    </main>
  );
}
