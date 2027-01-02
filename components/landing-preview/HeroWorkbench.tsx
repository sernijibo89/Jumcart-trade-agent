"use client";

import { useState } from "react";
import Link from "next/link";

type RouteKey = "ng-gh" | "ng-ke" | "ke-ug";

const SAMPLES: Record<
  RouteKey,
  {
    route: string;
    scheme: string;
    exporter: string;
    goods: string;
    hs: string;
    value: string;
    mismatchLabel: string;
    mismatchDetail: string;
    fixedDetail: string;
    docFlag: string;
  }
> = {
  "ng-gh": {
    route: "Nigeria → Ghana",
    scheme: "ECOWAS ETLS",
    exporter: "Lagos Agro Exports Ltd",
    goods: "Cocoa Butter",
    hs: "1804.00",
    value: "USD 18,000.00",
    mismatchLabel: "1,240 kg vs 1,200 kg",
    mismatchDetail: "Packing list shows 1,240 kg while invoice lists 1,200 kg.",
    fixedDetail: "1,200 kg × $15.00/kg = $18,000.00 agrees within 2% tolerance.",
    docFlag: "NEPC & ETLS Certificate of Origin flagged for confirmation.",
  },
  "ng-ke": {
    route: "Nigeria → Kenya",
    scheme: "AfCFTA",
    exporter: "Kano Sesame Traders",
    goods: "Raw Sesame Seed",
    hs: "1207.40",
    value: "USD 24,500.00",
    mismatchLabel: "USD 24,500 vs 23,100",
    mismatchDetail: "Invoice total differs from unit price × quantity by 5.7%.",
    fixedDetail: "25,000 kg × $0.98/kg = $24,500.00 agrees across both papers.",
    docFlag: "Phytosanitary & AfCFTA Certificate of Origin required.",
  },
  "ke-ug": {
    route: "Kenya → Uganda",
    scheme: "EAC",
    exporter: "Rift Valley Foods",
    goods: "Milled Maize Flour",
    hs: "1102.20",
    value: "USD 9,600.00",
    mismatchLabel: "Name mismatch",
    mismatchDetail: "Packing list omits 'Ltd' on exporter name vs commercial invoice.",
    fixedDetail: "Exporter & Importer names match identically on both documents.",
    docFlag: "EAC Simplified Certificate of Origin & KEBS mark ready.",
  },
};

export default function HeroWorkbench() {
  const [route, setRoute] = useState<RouteKey>("ng-gh");
  const [fixed, setFixed] = useState(false);
  const [scanning, setScanning] = useState(false);

  const sample = SAMPLES[route];

  function handleApplyFix() {
    if (fixed) {
      setFixed(false);
      return;
    }
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setFixed(true);
    }, 360);
  }

  return (
    <div className="relative mx-auto max-w-5xl">
      {/* Ambient layered shadow & glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-5 rounded-[2.25rem] bg-gradient-to-tr from-[#E5A93C]/20 via-slate-200/50 to-[#0A1120]/10 blur-2xl"
      />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_32px_90px_-18px_rgba(10,17,32,0.18)]">
        {/* Top Chrome + Route Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/95 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            <span className="ml-2 rounded-md bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-500 ring-1 ring-slate-200/80">
              jumcart.com/check
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["ng-gh", "ng-ke", "ke-ug"] as RouteKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setRoute(key);
                  setFixed(false);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  route === key
                    ? "bg-[#0A1120] text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-[#0A1120]"
                }`}
              >
                {SAMPLES[key].route}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Interactive Workbench */}
        <div className="grid divide-y divide-slate-100 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left Pane: Shipment Data */}
          <div className="p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Shipment Pack
              </p>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0A1120]">
                {sample.scheme}
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <span className="text-slate-500">Exporter</span>
                <span className="font-semibold text-[#0A1120]">{sample.exporter}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <span className="text-slate-500">Goods & HS</span>
                <span className="font-mono font-semibold text-[#0A1120]">
                  {sample.hs} · {sample.goods}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <span className="text-slate-500">Declared Value</span>
                <span className="font-mono font-semibold text-[#0A1120]">{sample.value}</span>
              </div>
              <div
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-all duration-300 ${
                  fixed
                    ? "border-emerald-200 bg-emerald-50/80"
                    : "border-rose-200 bg-rose-50/80"
                }`}
              >
                <span className="text-slate-600">Cross-Doc Check</span>
                <span
                  className={`font-mono text-xs font-bold ${
                    fixed ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {fixed ? "Agreed (Verified)" : sample.mismatchLabel}
                </span>
              </div>
            </div>

            {/* Interactive Fix Button */}
            <button
              type="button"
              onClick={handleApplyFix}
              className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                fixed
                  ? "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  : "bg-[#0A1120] text-white shadow-md hover:bg-[#13203B]"
              }`}
            >
              {scanning
                ? "Re-checking 7 rules..."
                : fixed
                  ? "↺ Reset to caught error"
                  : "Apply Fix & Re-check →"}
            </button>
          </div>

          {/* Right Pane: Live Compliance Verdict */}
          <div className="bg-slate-50/50 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  7-Rule Verification
                </p>
                <p className="mt-0.5 text-base font-bold text-[#0A1120]">
                  {fixed
                    ? "All 7 checks passed — broker ready"
                    : "Error caught before port dispatch"}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  fixed
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {fixed ? "7 / 7 Pass" : "5 Pass · 1 Look · 1 Fix"}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-[#0A1120]">
                    4-digit HS heading & corridor eligibility
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    HS {sample.hs} ({sample.goods}) verified for {sample.route}.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Pass
                </span>
              </div>

              <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-[#0A1120]">
                    Invoice & Packing List consistency
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {fixed ? sample.fixedDetail : sample.mismatchDetail}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    fixed
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {fixed ? "Pass" : "Needs a fix"}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-[#0A1120]">
                    Origin & border documents ({sample.scheme})
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {fixed
                      ? "Fixed Papers PDF & private share link ready to send."
                      : sample.docFlag}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    fixed
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {fixed ? "Pass" : "Needs a look"}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="rounded-md bg-white px-2.5 py-1 text-slate-600 ring-1 ring-slate-200">
                  {fixed ? "✓ Fixed Papers PDF" : "01. Auto-diff active"}
                </span>
                <span className="rounded-md bg-white px-2.5 py-1 text-slate-600 ring-1 ring-slate-200">
                  {fixed ? "✓ Private Share Link" : "02. 59 official sources"}
                </span>
              </div>
              <Link
                href="/check"
                className="rounded-full bg-[#E5A93C] px-4 py-2 text-xs font-bold text-[#0A1120] shadow-sm transition hover:bg-[#D4962A]"
              >
                Check your pack →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
