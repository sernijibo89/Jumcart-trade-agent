export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="gold-rule mx-auto" />
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
            Talk to us
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Questions about a check, a corridor, the price, or the waitlist?
            Write to us — a person reads every email.
          </p>
          <a
            href="mailto:enquiry@jumcart.com"
            className="mt-8 inline-block rounded-full bg-gold-500 px-8 py-4 text-lg font-semibold text-navy-950 shadow-lift transition hover:bg-gold-400"
          >
            enquiry@jumcart.com
          </a>

          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-7 text-left shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              What to write
            </h2>
            <p className="mt-3 text-slate-600">
              Four short lines are enough. Copy them into your email and fill
              in the blanks:
            </p>
            <ul className="mt-5 space-y-3 text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-bold text-gold-600">1.</span>
                <span>
                  <strong className="text-navy-900">Your name</strong> — who
                  you are.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-bold text-gold-600">2.</span>
                <span>
                  <strong className="text-navy-900">Your company</strong> — the
                  firm you work for, if any.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-bold text-gold-600">3.</span>
                <span>
                  <strong className="text-navy-900">Your corridor</strong> —
                  for example, Nigeria to Ghana.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 font-bold text-gold-600">4.</span>
                <span>
                  <strong className="text-navy-900">What is stuck</strong> —
                  the goods, and what went wrong with the paperwork.
                </span>
              </li>
            </ul>
          </div>

          <p className="mt-8 text-sm text-slate-500">
            Jumcart is part of P. Gonze Consultancy.
          </p>
        </div>
      </main>
    </div>
  );
}
