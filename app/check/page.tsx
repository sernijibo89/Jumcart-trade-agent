"use client";

import { useState } from "react";
import Link from "next/link";
import type { CheckSummary, Finding } from "@/lib/checks";

type FormState = {
  exporterName: string;
  importerName: string;
  packingExporterName: string;
  goodsDescription: string;
  hsCode: string;
  declaredValue: string;
  currency: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  originCountry: string;
  destinationCountry: string;
  invoiceNumber: string;
  packingListRef: string;
};

const EMPTY_FORM: FormState = {
  exporterName: "",
  importerName: "",
  packingExporterName: "",
  goodsDescription: "",
  hsCode: "",
  declaredValue: "",
  currency: "USD",
  quantity: "",
  unit: "kg",
  unitPrice: "",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
  invoiceNumber: "",
  packingListRef: "",
};

const CLEAN_EXAMPLE: FormState = {
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
  packingExporterName: "Green Harvest Agro Ltd",
  goodsDescription: "Dried groundnuts, 50kg bags",
  hsCode: "120242",
  declaredValue: "12500",
  currency: "USD",
  quantity: "25000",
  unit: "kg",
  unitPrice: "0.50",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
  invoiceNumber: "INV-2026-014",
  packingListRef: "PL-2026-014",
};

const BROKEN_EXAMPLE: FormState = {
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
  packingExporterName: "Green Harvest Trading Co",
  goodsDescription: "Dried groundnuts, 50kg bags",
  hsCode: "999999",
  declaredValue: "12500",
  currency: "USD",
  quantity: "25000",
  unit: "kg",
  unitPrice: "0.80",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
  invoiceNumber: "INV-2026-014",
  packingListRef: "PL-2026-014",
};

function badge(result: string) {
  if (result === "pass") return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (result === "fix") return "bg-red-100 text-red-800 border-red-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy-900">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
      />
    </div>
  );
}

export default function CheckPage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<CheckSummary | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [aiNote, setAiNote] = useState("");

  function set(key: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSummary(null);
    setFindings([]);
    setAiNote("");
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        summary?: CheckSummary;
        findings?: Finding[];
        aiNote?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "The check failed. Please try again.");
        return;
      }
      setSummary(data.summary ?? null);
      setFindings(data.findings ?? []);
      setAiNote(data.aiNote ?? "");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-lg font-bold text-white">
              J
            </span>
            <span className="text-lg font-bold text-navy-900">Jumcart Trade</span>
          </Link>
          <Link href="/" className="text-sm font-medium text-slate-600 hover:text-navy-900">
            ← Back home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-bold text-navy-900">
          Check your export paperwork
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Paste the key lines from your invoice and packing list. We check the
          HS code, the AfCFTA origin rule, and whether the two documents agree.
          Demo only — nothing here is filed with customs.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setForm(CLEAN_EXAMPLE)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            Fill a clean example
          </button>
          <button
            type="button"
            onClick={() => setForm(BROKEN_EXAMPLE)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            Fill a broken example
          </button>
          <button
            type="button"
            onClick={() => setForm(EMPTY_FORM)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Clear the form
          </button>
        </div>

        <form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-navy-900">Invoice</h2>
            <Field label="Exporter name (invoice)" value={form.exporterName} onChange={(v) => set("exporterName", v)} placeholder="e.g. Green Harvest Agro Ltd" />
            <Field label="Importer name" value={form.importerName} onChange={(v) => set("importerName", v)} placeholder="e.g. Accra Foods Ltd" />
            <Field label="Invoice number" value={form.invoiceNumber} onChange={(v) => set("invoiceNumber", v)} placeholder="e.g. INV-2026-014" />
            <Field label="Goods description" value={form.goodsDescription} onChange={(v) => set("goodsDescription", v)} placeholder="e.g. Dried groundnuts, 50kg bags" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="HS code" value={form.hsCode} onChange={(v) => set("hsCode", v)} placeholder="e.g. 1202" />
              <Field label="Currency" value={form.currency} onChange={(v) => set("currency", v)} placeholder="NGN, GHS, USD" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Quantity" value={form.quantity} onChange={(v) => set("quantity", v)} placeholder="25000" />
              <Field label="Unit" value={form.unit} onChange={(v) => set("unit", v)} placeholder="kg" />
              <Field label="Unit price" value={form.unitPrice} onChange={(v) => set("unitPrice", v)} placeholder="0.50" />
            </div>
            <Field label="Declared value" value={form.declaredValue} onChange={(v) => set("declaredValue", v)} placeholder="e.g. 12500" />
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-navy-900">Packing list + route</h2>
            <Field label="Exporter name (packing list)" value={form.packingExporterName} onChange={(v) => set("packingExporterName", v)} placeholder="Must match the invoice name" />
            <Field label="Packing list ref" value={form.packingListRef} onChange={(v) => set("packingListRef", v)} placeholder="e.g. PL-2026-014" />
            <Field label="Country of origin" value={form.originCountry} onChange={(v) => set("originCountry", v)} placeholder="Nigeria" />
            <Field label="Destination country" value={form.destinationCountry} onChange={(v) => set("destinationCountry", v)} placeholder="Ghana" />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-accent-500 px-6 py-3 font-semibold text-white hover:bg-accent-600 disabled:opacity-60"
            >
              {loading ? "Checking..." : "Check my paperwork"}
            </button>
            {error && (
              <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            )}
            <p className="text-xs text-slate-500">
              Demo only. No documents are filed. Your broker makes the final
              call on every pack.
            </p>
          </div>
        </form>

        {summary && (
          <section className="mt-10">
            <div className="rounded-xl bg-navy-900 px-6 py-5 text-white">
              <h2 className="text-xl font-bold">{summary.verdict}</h2>
              <p className="mt-1 text-slate-300">
                {summary.passCount} pass · {summary.flagCount} need a look ·{" "}
                {summary.fixCount} need a fix
              </p>
              {aiNote && <p className="mt-2 text-sm text-slate-400">{aiNote}</p>}
            </div>
            <div className="mt-6 space-y-4">
              {findings.map((f, i) => (
                <div
                  key={`${f.check}-${i}`}
                  className="rounded-xl border border-slate-200 p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${badge(f.result)}`}
                    >
                      {f.result}
                    </span>
                    <h3 className="font-bold text-navy-900">{f.check}</h3>
                    <span className="ml-auto text-xs text-slate-500">
                      {f.source === "ai" ? "AI check" : "Rules check"} · confidence:{" "}
                      {f.confidence}
                    </span>
                  </div>
                  <p className="mt-2 text-slate-600">{f.explanation}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
