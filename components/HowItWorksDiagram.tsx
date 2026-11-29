// One pictorial diagram: how Jumcart Trade works.
// A single panel, five nodes, arrows between them. Short labels only —
// no long text, no stats. Horizontal on desktop, vertical on a phone.

const STEPS = [
  {
    n: "1",
    label: "Paste the details",
    line: "Invoice + packing list, 2 minutes.",
  },
  {
    n: "2",
    label: "7 checks run",
    line: "Codes, rules and names checked.",
  },
  {
    n: "3",
    label: "Plain-word report",
    line: "Pass, flag or fix for each check.",
  },
  {
    n: "4",
    label: "Fix what is wrong",
    line: "The report says exactly what to fix.",
  },
  {
    n: "5",
    label: "Broker files it",
    line: "Your broker files the clean pack.",
  },
];

export default function HowItWorksDiagram() {
  return (
    <div className="rounded-3xl bg-navy-950 px-4 py-6 shadow-lift sm:px-8 sm:py-8">
      <div className="flex flex-col items-stretch gap-1.5 md:flex-row md:items-stretch md:gap-0">
        {STEPS.map((step, i) => (
          <div key={step.n} className="flex flex-1 flex-col md:flex-row md:items-stretch">
            <div className="flex flex-1 flex-col items-center rounded-2xl border border-white/10 bg-white/5 px-3 py-4 text-center sm:py-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 font-display text-base font-bold text-navy-950">
                {step.n}
              </span>
              <p className="mt-3 font-display text-base font-bold leading-snug text-white">
                {step.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">
                {step.line}
              </p>
            </div>
            {i < STEPS.length - 1 && (
              <>
                <span
                  aria-hidden
                  className="hidden items-center justify-center px-2 text-2xl font-bold text-gold-400 md:flex"
                >
                  →
                </span>
                <span
                  aria-hidden
                  className="flex items-center justify-center py-0.5 text-xl font-bold text-gold-400 md:hidden"
                >
                  ↓
                </span>
              </>
            )}
          </div>
        ))}
      </div>
      <p className="mt-5 text-center text-sm text-slate-400">
        Nothing is filed by us. Your licensed broker files every pack.
      </p>
    </div>
  );
}
