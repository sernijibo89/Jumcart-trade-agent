// The Fix — corrected invoice + packing list as one branded PDF.
// Only two kinds of values ever go in:
//   (a) values the user typed on the check form, and
//   (b) corrections the checker itself found, from the user's own
//       numbers — the packing-list name from the invoice name, and
//       the declared value from quantity times unit price.
// A field that is empty, or cannot be corrected from the user's own
// data, shows "Add this" — it is never guessed or invented. Every
// corrected value is marked "(fixed)" and listed up front, so the
// broker can see exactly what changed.

import { jsPDF } from "jspdf";
import { reportRef } from "./check-report-pdf";
import {
  BOX_FILL,
  GREEN_700,
  MARGIN,
  NAVY_900,
  RED_700,
  SLATE_700,
  contentWidth,
  drawHeaderBand,
  finishPdf,
  formatDateTime,
  paragraph,
  safeText,
  sectionHeading,
  twoColTable,
} from "./pdf-kit";

export interface FixedPapersData {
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
  corridor: string; // label, e.g. "Nigeria → Ghana"
  verdict: string;
  passCount: number;
  flagCount: number;
  fixCount: number;
  // Findings, in plain words — only their names and results are used.
  findings: { check: string; result: "pass" | "flag" | "fix" }[];
  date: string; // ISO date string of the check
}

export interface FixedPapersDataFromSaved {
  exporterName?: string;
  importerName?: string;
  packingExporterName?: string;
  goodsDescription?: string;
  goods?: string;
  hsCode?: string;
  declaredValue?: string;
  currency?: string;
  quantity?: string;
  unit?: string;
  unitPrice?: string;
  originCountry?: string;
  destinationCountry?: string;
  invoiceNumber?: string;
  packingListRef?: string;
  corridor?: string;
  verdict?: string;
  passCount?: number;
  flagCount?: number;
  fixCount?: number;
  findings?: { check: string; result: "pass" | "flag" | "fix" }[];
  date?: string;
}

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

function toNumber(value: string | undefined): number | null {
  if (!clean(value)) return null;
  const n = Number(clean(value).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

export interface Correction {
  field: string;
  from: string;
  to: string;
}

/**
 * Work out the corrected values from the user's own data, and list
 * every correction. Nothing is ever invented: a correction only
 * happens when the user's own numbers disagree with each other.
 */
export function deriveCorrections(
  data: FixedPapersData,
): { corrected: FixedPapersData; corrections: Correction[] } {
  const corrected: FixedPapersData = { ...data };
  const corrections: Correction[] = [];

  // The packing-list name must match the invoice name — use the
  // invoice name, which the user typed.
  const invoiceName = clean(data.exporterName);
  const packingName = clean(data.packingExporterName);
  if (
    invoiceName &&
    packingName &&
    invoiceName.toLowerCase() !== packingName.toLowerCase()
  ) {
    corrected.packingExporterName = invoiceName;
    corrections.push({
      field: "Packing-list exporter name",
      from: packingName,
      to: invoiceName,
    });
  }

  // The declared value must equal quantity times unit price — use the
  // user's own quantity and unit price.
  const value = toNumber(data.declaredValue);
  const quantity = toNumber(data.quantity);
  const unitPrice = toNumber(data.unitPrice);
  if (value !== null && quantity !== null && unitPrice !== null) {
    const expected = quantity * unitPrice;
    if (Math.abs(expected - value) / value > 0.02) {
      corrected.declaredValue = String(expected);
      corrections.push({
        field: "Declared value",
        from: data.declaredValue.trim(),
        to: String(expected),
      });
    }
  }

  return { corrected, corrections };
}

/** Build the fixed-papers data from a saved check (dashboard). */
export function fixedPapersDataFromSaved(
  check: FixedPapersDataFromSaved,
): FixedPapersData {
  return {
    exporterName: check.exporterName ?? "",
    importerName: check.importerName ?? "",
    packingExporterName: check.packingExporterName ?? "",
    goodsDescription: check.goodsDescription ?? check.goods ?? "",
    hsCode: check.hsCode ?? "",
    declaredValue: check.declaredValue ?? "",
    currency: check.currency ?? "",
    quantity: check.quantity ?? "",
    unit: check.unit ?? "",
    unitPrice: check.unitPrice ?? "",
    originCountry: check.originCountry ?? "",
    destinationCountry: check.destinationCountry ?? "",
    invoiceNumber: check.invoiceNumber ?? "",
    packingListRef: check.packingListRef ?? "",
    corridor: check.corridor ?? "",
    verdict: check.verdict ?? "",
    passCount: check.passCount ?? 0,
    flagCount: check.flagCount ?? 0,
    fixCount: check.fixCount ?? 0,
    findings: (check.findings ?? []).map((f) => ({
      check: f.check,
      result: f.result,
    })),
    date: check.date ?? new Date().toISOString(),
  };
}

function fixedValue(value: string, wasFixed: boolean): string {
  const v = value.trim();
  if (!v) return "Add this";
  return wasFixed ? `${v} (fixed)` : v;
}

// Every field in the fixed papers uses this: an empty field —
// required or optional — shows "Add this", never a dash and never
// a guessed value. The intro line promises exactly this.
function addThis(value: string | undefined): string {
  const v = (value ?? "").trim();
  return v ? safeText(v) : "Add this";
}

function quantityText(d: FixedPapersData): string {
  const q = clean(d.quantity);
  if (!q) return "Add this";
  return clean(d.unit) ? `${q} ${clean(d.unit)}` : q;
}

function valueText(d: FixedPapersData, wasFixed: boolean): string {
  const v = clean(d.declaredValue);
  if (!v) return "Add this";
  const withCurrency = clean(d.currency) ? `${v} ${clean(d.currency)}` : v;
  return wasFixed ? `${withCurrency} (fixed)` : withCurrency;
}

/**
 * File name, e.g. Jumcart-Trade-Fixed-Papers-dried-groundnuts-20261129-1302.pdf
 */
export function fixedPapersPdfFilename(data: FixedPapersData): string {
  const slug = (data.goodsDescription || "shipment")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/, "");
  const d = new Date(data.date);
  const stamp = Number.isNaN(d.getTime())
    ? "unknown-date"
    : `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
  return `Jumcart-Trade-Fixed-Papers-${slug || "shipment"}-${stamp}.pdf`;
}

/** Build the corrected invoice + packing list PDF. */
export function buildFixedPapersPdf(data: FixedPapersData): jsPDF {
  const { corrected: c, corrections } = deriveCorrections(data);
  const ref = reportRef(data.date);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  drawHeaderBand(doc, {
    title: "Fixed papers",
    ref: `Fixed papers ${ref}`,
    dateLine: formatDateTime(data.date),
  });

  let y = 124;

  y = paragraph(
    doc,
    "These papers use the values you typed, with the fixes the check found. Fields marked 'Add this' are empty — fill them in before your broker files. Your licensed broker files these — Jumcart Trade never files for you.",
    y,
  );
  y += 8;

  // --- What was fixed ---
  y = sectionHeading(doc, "What was fixed", y);
  if (corrections.length === 0) {
    y = paragraph(
      doc,
      "No fixes were needed — the values you typed are used as they are.",
      y,
    );
    y += 8;
  } else {
    for (const fix of corrections) {
      y = paragraph(
        doc,
        `${fix.field}: "${fix.from}" -> "${fix.to}".`,
        y,
      );
    }
    y += 8;
  }

  // --- The check, in short ---
  y = sectionHeading(doc, "The check, in short", y);
  const verdictColor = c.fixCount > 0 ? RED_700 : GREEN_700;
  doc.setFillColor(...BOX_FILL);
  doc.roundedRect(MARGIN, y, contentWidth(doc), 66, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...verdictColor);
  doc.text(c.verdict || "Checked.", MARGIN + 14, y + 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_700);
  doc.text(
    `${c.passCount} pass · ${c.flagCount} need a look · ${c.fixCount} need a fix`,
    MARGIN + 14,
    y + 42,
  );
  y += 66 + 14;

  const nameFixed = corrections.some(
    (x) => x.field === "Packing-list exporter name",
  );
  const valueFixed = corrections.some(
    (x) => x.field === "Declared value",
  );

  // --- INVOICE (corrected) ---
  y = sectionHeading(doc, "Invoice — corrected", y);
  y = twoColTable(
    doc,
    [
      ["Exporter", addThis(c.exporterName)],
      ["Importer", addThis(c.importerName)],
      ["Invoice no.", addThis(c.invoiceNumber)],
      ["Goods", addThis(c.goodsDescription)],
      ["HS code", c.hsCode ? `HS ${c.hsCode.trim()}` : "Add this"],
      ["Quantity", quantityText(c)],
      ["Unit price", fixedValue(c.unitPrice, false)],
      ["Declared value", valueText(c, valueFixed)],
      ["Currency", fixedValue(c.currency, false)],
      ["Origin", addThis(c.originCountry)],
      ["Destination", addThis(c.destinationCountry)],
      ["Corridor", addThis(c.corridor)],
    ],
    y,
    { boldFirstColumn: true },
  );
  y += 22;

  // --- PACKING LIST (corrected) ---
  y = sectionHeading(doc, "Packing list — corrected", y);
  y = twoColTable(
    doc,
    [
      [
        "Exporter (packing list)",
        fixedValue(c.packingExporterName, nameFixed),
      ],
      ["Packing list ref.", addThis(c.packingListRef)],
      ["Goods", addThis(c.goodsDescription)],
      ["HS code", c.hsCode ? `HS ${c.hsCode.trim()}` : "Add this"],
      ["Quantity", quantityText(c)],
      ["Declared value", valueText(c, valueFixed)],
      ["Currency", fixedValue(c.currency, false)],
      ["Origin", addThis(c.originCountry)],
      ["Destination", addThis(c.destinationCountry)],
      ["Corridor", addThis(c.corridor)],
    ],
    y,
    { boldFirstColumn: true },
  );
  y += 22;

  // --- The checks that ran ---
  y = sectionHeading(doc, "The checks that ran", y);
  if (c.findings.length === 0) {
    y = paragraph(
      doc,
      "Findings were not saved for this check — run it again to list them here.",
      y,
    );
  } else {
    for (const f of c.findings) {
      const mark =
        f.result === "pass"
          ? "Passed"
          : f.result === "fix"
            ? "Needs a fix"
            : "Needs a look";
      y = paragraph(doc, `${f.check} — ${mark}.`, y);
    }
  }
  y += 8;

  y = paragraph(
    doc,
    "Your licensed broker files these — Jumcart Trade never files for you.",
    y,
    { bold: true, color: NAVY_900 },
  );

  return finishPdf(doc);
}
