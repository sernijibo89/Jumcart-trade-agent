import type { Metadata } from "next";
import HsLookupTool from "@/components/HsLookupTool";

export const metadata: Metadata = {
  title: "Look up an HS code — Jumcart Trade",
  description:
    "Type an HS code and see in plain words what it means — and whether the checker covers it. Free, no signup.",
};

export default function HsLookupPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Look up an HS code
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          This is a 4-digit HS heading lookup. It explains the heading in plain words; it does not confirm the full 6, 8 or 10-digit customs code. Your broker confirms the exact code before filing. Free, no signup.
        </p>
        <div className="mt-10">
          <HsLookupTool />
        </div>
      </main>
    </div>
  );
}
