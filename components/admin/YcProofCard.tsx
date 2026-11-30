// YC proof card — the numbers YC will ask for, real counts only.
// "Passed" means one thing everywhere on the site: fixCount === 0.
// Repeat buyers per broker cannot be counted yet — payments do
// not carry a broker name — so the card says so plainly instead
// of guessing.

"use client";

export default function YcProofCard({
  brokerPayments,
  packsPassed,
  moneyTotal,
  checksRun,
}: {
  brokerPayments: number;
  packsPassed: number;
  moneyTotal: number;
  checksRun: number;
}) {
  const rows = [
    {
      label: "Broker-plan payments",
      value: String(brokerPayments),
      note: "Broker plan and Broker monthly payments recorded.",
    },
    {
      label: "Packs passed",
      value: String(packsPassed),
      note: "Packs with nothing to fix.",
    },
    {
      label: "Total money in",
      value: `$${moneyTotal.toLocaleString("en-US")}`,
      note: "Real payments only.",
    },
    {
      label: "Checks run",
      value: String(checksRun),
      note: "Every check in Jumcart Trade.",
    },
  ];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
      <h3 className="font-display text-xl font-bold text-navy-900">
        Proof for YC
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        The numbers YC will ask for — real counts only, nothing guessed.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-xl border border-slate-200 bg-slate-50 p-5"
          >
            <p className="font-display text-3xl font-bold text-navy-900">
              {row.value}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {row.label}
            </p>
            <p className="mt-1 text-sm text-slate-500">{row.note}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        Repeat buyers per broker: Needs accounts — not counted yet.
        Payments do not carry a broker name, so no broker can be tied
        to a repeat payment until accounts arrive.
      </p>
    </div>
  );
}
