// Owner checks — Jibo's own test tool, on the admin panel.
// The owner runs as many checks as he wants, on any corridor and
// any product, with no plan and no payment. The 5-free-checks limit
// does not apply here, and nothing is counted: these checks never
// touch the usage counter, are never saved into the checks history,
// and never enter the business numbers (checks run, packs passed,
// money, proof wall, top exporters). They run in the browser only,
// with the same 7 deterministic checks as the check page — no
// server call, no AI note, nothing saved. The result is shown on
// the spot only.
// HONEST NOTE: the sign-in wall is paused, so anyone with the
// /admin link can open this page and use these owner checks until
// the wall comes back. The admin page already says the wall is off.
"use client";

import { useRef, useState } from "react";
import {
  runDeterministicChecks,
  summarise,
  type CheckSummary,
  type Finding,
  type ShipmentInput,
} from "@/lib/checks";
import { CORRIDORS, corridorLabel, findCorridor } from "@/lib/corridors";
import { documentsForCorridor } from "@/lib/corridor-documents";
import { findProduct, productsForCorridor } from "@/lib/products";
import PapersChecklist from "@/components/PapersChecklist";

type FormState = {
  corridor: string;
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
  corridor: "ng-gh",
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

// A clean pack, the same example the check page uses. "Test this
// corridor" starts from this example, on the corridor picked.
const CLEAN_EXAMPLE: FormState = {
  corridor: "ng-gh",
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

const CURRENCIES = ["USD", "NGN", "GHS", "KES", "ZAR"];
const UNITS = ["kg", "tonnes", "bags", "cartons", "pieces", "litres"];

function badge(result: string) {
  if (result === "pass")
    return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (result === "fix") return "bg-red-100 text-red-800 border-red-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
}

function badgeLabel(result: string) {
  if (result === "pass") return "Passed";
  if (result === "fix") return "Needs a fix";
  return "Needs a look";
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy-900">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  id: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-navy-900"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function OwnerCheck() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  // Goods picked from the dropdown: a product name on this corridor,
  // "other" when the owner types their own goods, "" when nothing
  // is picked.
  const [goodsPick, setGoodsPick] = useState("");
  const [summary, setSummary] = useState<CheckSummary | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const formRef = useRef<HTMLDivElement | null>(null);

  function set(key: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  // Picking a corridor sets the origin and destination to match it.
  // A good that is not on the new corridor must not stay behind.
  function setCorridor(id: string) {
    const c = findCorridor(id);
    const stale =
      goodsPick !== "" &&
      goodsPick !== "other" &&
      !productsForCorridor(c.id).some((p) => p.name === goodsPick);
    setForm((f) => ({
      ...f,
      corridor: c.id,
      originCountry: c.origin,
      destinationCountry: c.destination,
      ...(stale ? { goodsDescription: "", hsCode: "" } : {}),
    }));
    if (stale) setGoodsPick("other");
  }

  // Which dropdown value a filled form maps to: the first product
  // on that corridor with the form's 4-digit HS code, else "other".
  function goodsPickFor(f: FormState): string {
    const code4 = f.hsCode.replace(/[^0-9]/g, "").slice(0, 4);
    if (code4) {
      const match = productsForCorridor(f.corridor).find(
        (p) => p.hs === code4,
      );
      if (match) return match.name;
    }
    return "other";
  }

  function loadExample(example: FormState) {
    setForm(example);
    setGoodsPick(goodsPickFor(example));
  }

  // Picking a good from the dropdown fills the goods description in
  // plain words and the 4-digit HS code.
  function pickGoods(name: string) {
    setGoodsPick(name);
    if (name === "" || name === "other") return;
    const product = findProduct(name);
    if (!product) return;
    setForm((f) => ({
      ...f,
      goodsDescription: product.name,
      hsCode: product.hs,
    }));
  }

  // "Test this corridor": pre-fill the form for that corridor, from
  // the clean example, with the corridor's first product. The owner
  // only changes what he wants to test, then runs the check.
  function testCorridor(id: string) {
    const c = findCorridor(id);
    const first = productsForCorridor(id)[0];
    const next: FormState = {
      ...CLEAN_EXAMPLE,
      corridor: c.id,
      originCountry: c.origin,
      destinationCountry: c.destination,
      goodsDescription: first ? first.name : CLEAN_EXAMPLE.goodsDescription,
      hsCode: first ? first.hs : CLEAN_EXAMPLE.hsCode,
    };
    setForm(next);
    setGoodsPick(first ? first.name : "other");
    setSummary(null);
    setFindings([]);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // The check itself — the same 7 deterministic checks as the check
  // page, run here in the browser. No server call, no usage, no
  // save, no count. The result lives on this page only.
  function runOwnerCheck() {
    // The form carries one extra field (corridor) that the checker
    // does not take — build the shipment input field by field.
    const shipment: ShipmentInput = {
      exporterName: form.exporterName,
      importerName: form.importerName,
      packingExporterName: form.packingExporterName,
      goodsDescription: form.goodsDescription,
      hsCode: form.hsCode,
      declaredValue: form.declaredValue,
      currency: form.currency,
      quantity: form.quantity,
      unit: form.unit,
      unitPrice: form.unitPrice,
      originCountry: form.originCountry,
      destinationCountry: form.destinationCountry,
      invoiceNumber: form.invoiceNumber,
      packingListRef: form.packingListRef,
    };
    const found = runDeterministicChecks(
      shipment,
      findCorridor(form.corridor),
    );
    setFindings(found);
    setSummary(summarise(found));
  }

  return (
    <div>
      <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
        Your own test bench. Run as many checks as you want, on any
        corridor and any product — no plan, no payment, no limit.
        Nothing here is saved and nothing is counted.
      </p>
      <p className="mt-3 inline-block rounded-full border border-gold-200 bg-gold-100/60 px-5 py-2 text-sm font-bold text-navy-900">
        Owner test checks — unlimited, free, and never counted in your
        business numbers.
      </p>

      {/* Papers per corridor — what each route needs, and a button
          that pre-fills the test form for that corridor. */}
      <h3 className="mt-8 font-display text-xl font-bold text-navy-900">
        Papers on each corridor
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        The papers each route needs, from the verified list. Pick a
        corridor to test it.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {CORRIDORS.map((c) => {
          const docs = documentsForCorridor(c.id);
          const scheme =
            c.originScheme === "etls"
              ? "ECOWAS ETLS"
              : c.originScheme === "eac"
                ? "EAC"
                : "AfCFTA";
          return (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
            >
              <p className="font-display text-lg font-bold text-navy-900">
                {corridorLabel(c)}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {scheme} · {docs.length} papers
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-start gap-2">
                    <span className="mt-0.5 font-bold text-gold-500">✓</span>
                    <span>{d.name}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => testCorridor(c.id)}
                className="mt-5 w-full rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
              >
                Test this corridor →
              </button>
            </div>
          );
        })}
      </div>

      {/* The test form */}
      <div
        ref={formRef}
        className="mt-8 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-7"
      >
        <h3 className="font-display text-xl font-bold text-navy-900">
          Run a test check
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => loadExample(CLEAN_EXAMPLE)}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 hover:bg-gold-100/50"
          >
            Fill a clean example
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setGoodsPick("");
              setSummary(null);
              setFindings([]);
            }}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Clear the form
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <h4 className="font-display text-lg font-bold text-navy-900">
              Invoice
            </h4>
            <Field
              label="Exporter name (invoice)"
              value={form.exporterName}
              onChange={(v) => set("exporterName", v)}
              placeholder="e.g. Green Harvest Agro Ltd"
            />
            <Field
              label="Importer name"
              value={form.importerName}
              onChange={(v) => set("importerName", v)}
              placeholder="e.g. Accra Foods Ltd"
            />
            <Field
              label="Invoice number"
              value={form.invoiceNumber}
              onChange={(v) => set("invoiceNumber", v)}
              placeholder="e.g. INV-2026-014"
            />
            <SelectField
              label="Goods on this corridor"
              id="owner-goods-pick"
              value={goodsPick}
              onChange={pickGoods}
              options={[
                { value: "", label: "Choose goods…" },
                ...productsForCorridor(form.corridor).map((p) => ({
                  value: p.name,
                  label: `${p.name} — HS ${p.hs}`,
                })),
                { value: "other", label: "Other goods — type it below" },
              ]}
            />
            <Field
              label="Goods description"
              value={form.goodsDescription}
              onChange={(v) => set("goodsDescription", v)}
              placeholder="e.g. Dried groundnuts, 50kg bags"
            />
            <div className="grid grid-cols-2 gap-4">
              <Field
                label="HS code (6 digits)"
                value={form.hsCode}
                onChange={(v) => set("hsCode", v)}
                placeholder="e.g. 120242"
              />
              <SelectField
                label="Currency"
                id="owner-currency"
                value={form.currency}
                onChange={(v) => set("currency", v)}
                options={CURRENCIES.map((c) => ({ value: c, label: c }))}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field
                label="Quantity"
                value={form.quantity}
                onChange={(v) => set("quantity", v)}
                placeholder="e.g. 25000"
              />
              <SelectField
                label="Unit"
                id="owner-unit"
                value={form.unit}
                onChange={(v) => set("unit", v)}
                options={UNITS.map((u) => ({ value: u, label: u }))}
              />
              <Field
                label="Unit price"
                value={form.unitPrice}
                onChange={(v) => set("unitPrice", v)}
                placeholder="e.g. 0.50"
              />
            </div>
            <Field
              label="Declared value"
              value={form.declaredValue}
              onChange={(v) => set("declaredValue", v)}
              placeholder="e.g. 12500"
            />
          </div>

          <div className="space-y-4">
            <h4 className="font-display text-lg font-bold text-navy-900">
              Packing list + route
            </h4>
            <div>
              <label
                htmlFor="owner-corridor"
                className="block text-sm font-semibold text-navy-900"
              >
                Corridor
              </label>
              <select
                id="owner-corridor"
                value={form.corridor}
                onChange={(e) => setCorridor(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              >
                {CORRIDORS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {corridorLabel(c)}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-slate-600">
                Origin: {findCorridor(form.corridor).origin} · Destination:{" "}
                {findCorridor(form.corridor).destination} — set by your
                corridor.
              </p>
            </div>
            <Field
              label="Exporter name (packing list)"
              value={form.packingExporterName}
              onChange={(v) => set("packingExporterName", v)}
              placeholder="Must match the invoice name"
            />
            <Field
              label="Packing list ref"
              value={form.packingListRef}
              onChange={(v) => set("packingListRef", v)}
              placeholder="e.g. PL-2026-014"
            />
            <button
              type="button"
              onClick={runOwnerCheck}
              className="w-full rounded-full bg-gold-500 px-6 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
            >
              Run all 7 checks →
            </button>
            <p className="text-xs leading-relaxed text-slate-500">
              A test only — nothing is saved, nothing is counted, and
              nothing is filed. Your broker makes the final call on
              every pack.
            </p>
          </div>
        </div>
      </div>

      {/* The result, on the spot only */}
      {summary && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Test result — not saved
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold text-navy-900">
            {summary.verdict}
          </h3>
          <p className="mt-2 text-slate-600">
            {form.goodsDescription || "Shipment"} ·{" "}
            {corridorLabel(findCorridor(form.corridor))}
          </p>
          <p className="mt-1 text-sm font-bold text-navy-900">
            {summary.passCount} pass · {summary.flagCount} need a look ·{" "}
            {summary.fixCount} need a fix
          </p>
          <ul className="mt-6 space-y-4">
            {findings.map((f) => (
              <li
                key={f.check}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-navy-900">{f.check}</p>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${badge(f.result)}`}
                  >
                    {badgeLabel(f.result)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {f.explanation}
                </p>
              </li>
            ))}
          </ul>

          {/* The corridor's papers, Yes/No — so the owner can confirm
              whether papers are still needed on this route. */}
          <div key={form.corridor}>
            <PapersChecklist corridorId={form.corridor} />
          </div>
        </div>
      )}
    </div>
  );
}
