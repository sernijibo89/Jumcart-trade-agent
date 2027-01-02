"use client";

// Bulk check — for brokers. Check up to 5 packs at once, one after
// another, and get one report per pack. Each pack uses one check from
// your allowance, and each finished check is saved on this device,
// the same as a single check. Plain words only.

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CheckSummary, Finding } from "@/lib/checks";
import { CORRIDORS, corridorLabel, findCorridor } from "@/lib/corridors";
import { buildCheckReportPdf, checkReportPdfFilename } from "@/lib/check-report-pdf";
import { findProduct, productsForCorridor } from "@/lib/products";
import { saveCheck, type SavedCheck } from "@/lib/saved-checks";
import { recordGuestCheckId } from "@/lib/guest-checks";
import SubscribePanel from "@/components/SubscribePanel";
import {
  FREE_CHECKS,
  canCheck,
  checksLeft,
  loadUsage,
  mirrorUsage,
  useOneCheck,
  type Usage,
} from "@/lib/usage";

const MAX_PACKS = 5;

type PackState = {
  corridor: string;
  goodsPick: string;
  goodsDescription: string;
  hsCode: string;
  declaredValue: string;
  currency: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  exporterName: string;
  importerName: string;
  invoiceNumber: string;
};

function emptyPack(): PackState {
  return {
    corridor: "ng-gh",
    goodsPick: "",
    goodsDescription: "",
    hsCode: "",
    declaredValue: "",
    currency: "USD",
    quantity: "",
    unit: "kg",
    unitPrice: "",
    exporterName: "",
    importerName: "",
    invoiceNumber: "",
  };
}

type PackResult = {
  status: "pending" | "skipped" | "done" | "error";
  message?: string;
  summary?: CheckSummary;
  findings?: Finding[];
  saved?: SavedCheck;
};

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
      <label className="block text-sm font-semibold text-navy-900">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
      />
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy-900">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
      >
        {children}
      </select>
    </div>
  );
}

export default function BulkCheckPage() {
  const [packs, setPacks] = useState<PackState[]>([emptyPack()]);
  const [results, setResults] = useState<PackResult[]>([]);
  const [running, setRunning] = useState(false);
  const [checks, setChecks] = useState<number | null>(null);
  const [usageState, setUsageState] = useState<Usage | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const local = loadUsage();
    setUsageState(local);
    setChecks(checksLeft(local));
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.usage) {
          const synced = mirrorUsage(d.usage as Usage);
          setUsageState(synced);
          setChecks(checksLeft(synced));
        }
      })
      .catch(() => {});
  }, []);

  function updatePack(index: number, patch: Partial<PackState>) {
    setPacks((prev) =>
      prev.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    );
  }

  // A corridor change sets the origin and destination for that pack.
  // A good that is not on the new corridor must not stay behind.
  function setPackCorridor(index: number, id: string) {
    const c = findCorridor(id);
    setPacks((prev) =>
      prev.map((p, i) => {
        if (i !== index) return p;
        const stale =
          p.goodsPick !== "" &&
          p.goodsPick !== "other" &&
          !productsForCorridor(c.id).some((prod) => prod.name === p.goodsPick);
        return {
          ...p,
          corridor: c.id,
          ...(stale ? { goodsPick: "", goodsDescription: "", hsCode: "" } : {}),
        };
      }),
    );
  }

  // Picking a good fills the goods name and the 4-digit HS code.
  // The broker can still extend the code to 6 digits in the HS field,
  // or pick "Other goods" and type the name.
  function pickGoods(index: number, name: string) {
    if (name === "" || name === "other") {
      updatePack(index, {
        goodsPick: name,
        ...(name === "" ? { goodsDescription: "", hsCode: "" } : {}),
      });
      return;
    }
    const product = findProduct(name);
    if (!product) return;
    updatePack(index, {
      goodsPick: name,
      goodsDescription: product.name,
      hsCode: product.hs,
    });
  }

  function addPack() {
    if (packs.length >= MAX_PACKS) return;
    setPacks((prev) => [...prev, emptyPack()]);
  }

  function removePack(index: number) {
    if (packs.length <= 1) return;
    setPacks((prev) => prev.filter((_, i) => i !== index));
    setResults((prev) => prev.filter((_, i) => i !== index));
  }

  // What a pack is missing, in plain words. Empty means it can run.
  function missingFields(pack: PackState): string[] {
    const missing: string[] = [];
    if (!pack.goodsDescription.trim()) missing.push("goods");
    if (!pack.hsCode.trim()) missing.push("HS code");
    if (!pack.declaredValue.trim()) missing.push("value");
    if (!pack.quantity.trim()) missing.push("quantity");
    return missing;
  }

  async function runAll() {
    if (running) return;
    setNotice("");
    const fresh: PackResult[] = packs.map((pack) => {
      const missing = missingFields(pack);
      if (missing.length > 0) {
        return {
          status: "skipped" as const,
          message: `Not run — this pack is missing: ${missing.join(", ")}. Fill those in and run it again.`,
        };
      }
      return { status: "pending" as const };
    });
    setResults(fresh);
    if (fresh.every((r) => r.status === "skipped")) {
      setNotice("No pack can run yet — fill in the missing details above.");
      return;
    }

    const activeToRun = fresh.filter((r) => r.status === "pending").length;
    const currentUsage = usageState ?? loadUsage();
    const leftNow = checksLeft(currentUsage);
    if (currentUsage.plan === "single" && activeToRun > 1) {
      setNotice(
        "A single-check plan (1 check) cannot be used for bulk checks of multiple packs. Remove extra packs or redeem a 5-check pack.",
      );
      return;
    }
    if (leftNow !== Number.POSITIVE_INFINITY && activeToRun > leftNow) {
      setNotice(
        leftNow <= 0
          ? "Your free checks are done. Sign in and purchase or redeem a plan to keep checking."
          : `You have ${leftNow} check${leftNow === 1 ? "" : "s"} remaining, which cannot run ${activeToRun} packs.`,
      );
      return;
    }

    setRunning(true);
    const next = [...fresh];
    for (let i = 0; i < packs.length; i++) {
      if (next[i].status === "skipped") continue;
      const pack = packs[i];
      if (!canCheck(loadUsage())) {
        next[i] = {
          status: "error",
          message:
            "No checks left — pick a plan to keep checking. The packs after this one did not run.",
        };
        // Every pack after this one cannot run either.
        for (let j = i + 1; j < packs.length; j++) {
          if (next[j].status === "pending") {
            next[j] = {
              status: "error",
              message: "No checks left — pick a plan to keep checking.",
            };
          }
        }
        setResults([...next]);
        break;
      }
      const corridor = findCorridor(pack.corridor);
      const body = {
        corridor: corridor.id,
        exporterName: pack.exporterName,
        importerName: pack.importerName,
        packingExporterName: pack.exporterName,
        goodsDescription: pack.goodsDescription,
        hsCode: pack.hsCode,
        declaredValue: pack.declaredValue,
        currency: pack.currency,
        quantity: pack.quantity,
        unit: pack.unit,
        unitPrice: pack.unitPrice,
        originCountry: corridor.origin,
        destinationCountry: corridor.destination,
        invoiceNumber: pack.invoiceNumber,
        packingListRef: "",
      };
      try {
        const res = await fetch("/api/check", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = (await res.json()) as {
          summary?: CheckSummary;
          findings?: Finding[];
          checkId?: string | null;
          usage?: Usage | null;
          guestFreeLeft?: number | null;
          exhausted?: boolean;
          error?: string;
        };
        if (!res.ok || !data.summary) {
          if (res.status === 402 && data.exhausted) {
            const base = usageState ?? loadUsage();
            const exhaustedUsage = mirrorUsage({
              ...base,
              freeUsed: FREE_CHECKS,
              paidChecks: 0,
            });
            setUsageState(exhaustedUsage);
            setChecks(0);
          }
          next[i] = {
            status: "error",
            message:
              data.error ??
              "This check did not work. Please check your connection and run it again.",
          };
        } else {
          if (!data.usage && data.checkId) {
            recordGuestCheckId(data.checkId);
          }
          const usage = data.usage
            ? mirrorUsage(data.usage)
            : typeof data.guestFreeLeft === "number"
              ? mirrorUsage({
                  ...(usageState ?? loadUsage()),
                  freeUsed: Math.max(0, FREE_CHECKS - data.guestFreeLeft),
                })
              : useOneCheck();
          setUsageState(usage);
          setChecks(checksLeft(usage));
          const saved: SavedCheck = {
            id: `bulk-${Date.now()}-${i}`,
            date: new Date().toISOString(),
            corridor: corridorLabel(corridor),
            goods: pack.goodsDescription,
            hsCode: pack.hsCode,
            verdict: data.summary.verdict,
            passCount: data.summary.passCount,
            flagCount: data.summary.flagCount,
            fixCount: data.summary.fixCount,
            findings: (data.findings ?? []).map((f) => ({
              check: f.check,
              result: f.result,
              explanation: f.explanation,
            })),
            exporterName: pack.exporterName,
            importerName: pack.importerName,
            quantity: pack.quantity,
            unit: pack.unit,
            declaredValue: pack.declaredValue,
            currency: pack.currency,
            invoiceNumber: pack.invoiceNumber,
            packingListRef: "",
            originCountry: corridor.origin,
            destinationCountry: corridor.destination,
          };
          const { id: _id, date: _date, ...toSave } = saved;
          saveCheck(toSave);
          next[i] = {
            status: "done",
            summary: data.summary,
            findings: data.findings ?? [],
            saved,
          };
        }
      } catch {
        next[i] = {
          status: "error",
          message:
            "Could not reach the server. Please check your connection and run this pack again.",
        };
      }
      setResults([...next]);
    }
    setRunning(false);
  }

  function downloadPdf(result: PackResult) {
    if (!result.saved) return;
    const doc = buildCheckReportPdf(result.saved);
    doc.save(checkReportPdfFilename(result.saved));
  }

  const doneCount = results.filter((r) => r.status === "done").length;

  return (
    <div className="bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
          For brokers
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Check up to 5 packs at once
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Add up to 5 packs, run all the checks at once, and get one report
          per pack. Each pack uses one check from your allowance. Checking
          one pack?{" "}
          <Link href="/check" className="font-semibold text-gold-700 underline">
            Use the single checker →
          </Link>
        </p>
        <p className="mt-6 inline-block rounded-full border border-gold-200 bg-gold-100/60 px-5 py-2 text-sm font-bold text-navy-900">
          {checks === null
            ? "Loading your checks…"
            : checks === Number.POSITIVE_INFINITY
              ? "Unlimited checks on your plan"
              : `Checks left: ${checks}`}
        </p>

        <div className="mt-10 space-y-6">
          {packs.map((pack, i) => (
            <section
              key={i}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Pack {i + 1}
                </h2>
                {packs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePack(i)}
                    disabled={running}
                    className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-semibold text-navy-900 transition hover:border-red-400 hover:text-red-700 disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Select
                  label="Route"
                  value={pack.corridor}
                  onChange={(v) => setPackCorridor(i, v)}
                >
                  {CORRIDORS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {corridorLabel(c)}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Goods"
                  value={pack.goodsPick}
                  onChange={(v) => pickGoods(i, v)}
                >
                  <option value="">Pick the goods</option>
                  {productsForCorridor(pack.corridor).map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} — HS {p.hs}
                    </option>
                  ))}
                  <option value="other">Other goods</option>
                </Select>
              </div>
              {pack.goodsPick === "other" && (
                <div className="mt-4">
                  <Field
                    label="Goods name"
                    value={pack.goodsDescription}
                    onChange={(v) => updatePack(i, { goodsDescription: v })}
                    placeholder="Type the goods, e.g. Dried groundnuts"
                  />
                </div>
              )}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="HS code"
                  value={pack.hsCode}
                  onChange={(v) => updatePack(i, { hsCode: v })}
                  placeholder="e.g. 120242"
                />
                <Field
                  label="Declared value"
                  value={pack.declaredValue}
                  onChange={(v) => updatePack(i, { declaredValue: v })}
                  placeholder="e.g. 12500"
                />
                <Field
                  label="Currency"
                  value={pack.currency}
                  onChange={(v) => updatePack(i, { currency: v })}
                  placeholder="USD"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Field
                    label="Quantity"
                    value={pack.quantity}
                    onChange={(v) => updatePack(i, { quantity: v })}
                    placeholder="e.g. 25000"
                  />
                  <Field
                    label="Unit"
                    value={pack.unit}
                    onChange={(v) => updatePack(i, { unit: v })}
                    placeholder="kg"
                  />
                </div>
                <Field
                  label="Unit price"
                  value={pack.unitPrice}
                  onChange={(v) => updatePack(i, { unitPrice: v })}
                  placeholder="e.g. 0.50"
                />
                <Field
                  label="Invoice number (optional)"
                  value={pack.invoiceNumber}
                  onChange={(v) => updatePack(i, { invoiceNumber: v })}
                  placeholder="e.g. INV-2026-014"
                />
                <Field
                  label="Exporter name"
                  value={pack.exporterName}
                  onChange={(v) => updatePack(i, { exporterName: v })}
                  placeholder="Name on the invoice"
                />
                <Field
                  label="Importer name"
                  value={pack.importerName}
                  onChange={(v) => updatePack(i, { importerName: v })}
                  placeholder="Name on the invoice"
                />
              </div>
              {results[i] && results[i].status !== "pending" && (
                <p
                  className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
                    results[i].status === "done"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                      : results[i].status === "skipped"
                        ? "border border-gold-300 bg-gold-100/60 text-navy-900"
                        : "border border-red-200 bg-red-50 text-red-800"
                  }`}
                >
                  {results[i].status === "done"
                    ? `Done — ${results[i].summary?.verdict ?? ""}`
                    : results[i].message}
                </p>
              )}
            </section>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={addPack}
            disabled={running || packs.length >= MAX_PACKS}
            className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500 disabled:opacity-50"
          >
            + Add another pack ({packs.length} of {MAX_PACKS})
          </button>
          <button
            type="button"
            onClick={runAll}
            disabled={running}
            className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:opacity-50"
          >
            {running ? "Checking…" : "Run all checks →"}
          </button>
          {results.length > 0 && !running && (
            <button
              type="button"
              onClick={() => setResults([])}
              className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
            >
              Clear results
            </button>
          )}
        </div>

        {notice && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-gold-300 bg-gold-100/60 px-4 py-3 text-sm font-medium text-navy-900"
          >
            {notice}
          </p>
        )}

        {checks !== null && checks <= 0 && (
          <div className="mt-8">
            <SubscribePanel heading="Your free checks are done." />
          </div>
        )}

        {results.length > 0 && (
          <section className="mt-12">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
              Your results
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
              {doneCount > 0
                ? `${doneCount} of ${packs.length} pack${packs.length === 1 ? "" : "s"} checked`
                : "Nothing checked yet"}
            </h2>
            <div className="mt-6 space-y-4">
              {results.map((result, i) => {
                const pack = packs[i];
                if (!pack) return null;
                const goods = pack.goodsDescription || `Pack ${i + 1}`;
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-bold text-navy-900">{goods}</h3>
                      <span className="text-sm text-slate-500">
                        {corridorLabel(findCorridor(pack.corridor))}
                      </span>
                    </div>
                    {result.status === "done" && result.summary ? (
                      <>
                        <p className="mt-2 font-semibold text-navy-900">
                          {result.summary.verdict}
                        </p>
                        <p className="mt-1 text-slate-600">
                          {result.summary.passCount} pass ·{" "}
                          {result.summary.flagCount} need a look ·{" "}
                          {result.summary.fixCount} need a fix
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => downloadPdf(result)}
                            className="rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800"
                          >
                            Download PDF ↓
                          </button>
                          <Link
                            href={`/check?corridor=${pack.corridor}&goods=${encodeURIComponent(pack.goodsDescription)}`}
                            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
                          >
                            Open in checker →
                          </Link>
                        </div>
                      </>
                    ) : result.status === "pending" ? (
                      <p className="mt-2 text-slate-600">
                        {running ? "Checking…" : "Waiting to run."}
                      </p>
                    ) : (
                      <p className="mt-2 leading-relaxed text-slate-600">
                        {result.message}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
