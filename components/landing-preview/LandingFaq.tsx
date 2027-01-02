"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Do you file my goods with customs?",
    a: "No. Jumcart Trade only checks your paperwork before submission. Your licensed customs broker always files the pack, keeping you safe and the broker in charge.",
  },
  {
    q: "What happens when a check flags an error?",
    a: "Your report explains the exact issue in plain words—such as a mismatch between invoice value and packing list weight. You can fix it, download the corrected pack, and re-check before filing.",
  },
  {
    q: "Which corridors are live right now?",
    a: "All five corridors are live: Nigeria → Ghana, Nigeria → Kenya, Nigeria → South Africa, Ghana → Nigeria, and Kenya → Uganda.",
  },
  {
    q: "Do you store or sell my shipment documents?",
    a: "No. We never sell your details. Guests can run 2 free checks without signing up, and signed-in users can review or delete their saved check history anytime.",
  },
  {
    q: "How do the 2 free checks work?",
    a: "You get 2 free demo checks with no signup and no card required. After that, $10 buys 1 check, $39 buys 5 checks, or licensed brokers can pay $49 per cleared shipment or $199 for a 30-day pass.",
  },
  {
    q: "Who pays—the exporter or the broker?",
    a: "Both plans exist. Exporters can check single files ($10) or packs ($39) before handing them over, while brokers pay per cleared shipment ($49) or use the 30-day unlimited pass ($199).",
  },
];

export default function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mt-8 space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(10,17,32,0.03)]"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="font-semibold text-[#0A1120]">{item.q}</span>
              <span className="text-lg font-bold text-slate-400">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
