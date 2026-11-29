// One saved check as a professional broker report — built with jsPDF +
// jspdf-autotable. Pure module: no window or document here, so the same
// code runs in the browser (dashboard download) and in plain Node
// (tests). Callers decide how to save the file — the dashboard calls
// doc.save(filename).
//
// Sections, in order: Shipment at a glance · Where you stand ·
// What to fix — do this first · Needs a look · Already passed ·
// What your broker should do next · disclaimer. Missing shipment
// values show "—"; nothing is ever invented.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { SavedCheck, SavedFinding } from "./saved-checks";

// Brand colours, the same navy + gold as the site and lib/my-data-pdf.ts.
const NAVY_950: [number, number, number] = [8, 20, 38];
const NAVY_900: [number, number, number] = [11, 31, 58];
const GOLD_500: [number, number, number] = [201, 162, 39];
const GOLD_400: [number, number, number] = [217, 182, 74];
const GREEN_700: [number, number, number] = [4, 120, 87];
const GOLD_700: [number, number, number] = [146, 110, 16];
const RED_700: [number, number, number] = [185, 28, 28];
const SLATE_700: [number, number, number] = [51, 65, 85];
const SLATE_500: [number, number, number] = [100, 116, 139];
const ROW_ALT: [number, number, number] = [244, 246, 248];
const BOX_FILL: [number, number, number] = [241, 245, 249];

const MARGIN = 40;
const TOTAL_PAGES = "{total_pages}";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatLong(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatLong(d)}, ${time}`;
}

/** Report reference, e.g. JT-20261129-1302. Shared with lib/share.ts. */
export function reportRef(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "JT-unknown";
  const p = (n: number) => String(n).padStart(2, "0");
  return `JT-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

// The built-in Helvetica font has no "→" glyph, so write corridors
// with "->" in the PDF instead of dropping the arrow.
function safeText(value: string): string {
  return value.replace(/→/g, "->");
}

function valueOrDash(value: string | undefined): string {
  const v = (value ?? "").trim();
  return v ? safeText(v) : "—";
}

/**
 * File name, e.g. Jumcart-Trade-Check-Report-dried-groundnuts-20261129-1302.pdf
 * Goods slug: lowercase words joined with hyphens, max 30 chars.
 */
export function checkReportPdfFilename(check: SavedCheck): string {
  const slug = (check.goods || "shipment")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/, "");
  const d = new Date(check.date);
  const stamp = Number.isNaN(d.getTime())
    ? "unknown-date"
    : `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
  return `Jumcart-Trade-Check-Report-${slug || "shipment"}-${stamp}.pdf`;
}

function drawFooter(doc: jsPDF, pageNumber: number): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...SLATE_500);
  doc.text("Jumcart Trade — paperwork, checked.", MARGIN, pageHeight - 28);
  doc.text("enquiry@jumcart.com", pageWidth / 2, pageHeight - 28, {
    align: "center",
  });
  doc.text(
    `Page ${pageNumber} of ${TOTAL_PAGES}`,
    pageWidth - MARGIN,
    pageHeight - 28,
    { align: "right" },
  );
}

function pageHeightOf(doc: jsPDF): number {
  return doc.internal.pageSize.getHeight();
}

function contentWidth(doc: jsPDF): number {
  return doc.internal.pageSize.getWidth() - MARGIN * 2;
}

/** If less than `needed` points are left on the page, start a new one. */
function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > pageHeightOf(doc) - 48) {
    doc.addPage();
    return 56;
  }
  return y;
}

/** Section heading with a short gold rule. Returns the y below it. */
function sectionHeading(doc: jsPDF, text: string, y: number): number {
  const next = ensureSpace(doc, y, 34);
  doc.setTextColor(...NAVY_900);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(text, MARGIN, next);
  doc.setFillColor(...GOLD_500);
  doc.rect(MARGIN, next + 6, 34, 2, "F");
  return next + 22;
}

/** Wrapped plain-words paragraph. Returns the y below it. */
function paragraph(
  doc: jsPDF,
  text: string,
  y: number,
  opts?: { bold?: boolean; color?: [number, number, number]; size?: number },
): number {
  const size = opts?.size ?? 10.5;
  const lines = doc.splitTextToSize(safeText(text), contentWidth(doc));
  const next = ensureSpace(doc, y, lines.length * (size + 5) + 8);
  doc.setFont("helvetica", opts?.bold ? "bold" : "normal");
  doc.setFontSize(size);
  doc.setTextColor(...(opts?.color ?? SLATE_700));
  doc.text(lines, MARGIN, next);
  return next + lines.length * (size + 5) + 6;
}

/**
 * Two-column table. Default head is "Item | What it means / what to fix"
 * (findings tables); the "Shipment at a glance" table passes its own
 * head, "Item | Details" — the findings header was wrong there.
 * Returns the y below the table.
 */
function findingTable(
  doc: jsPDF,
  rows: Array<[string, string]>,
  startY: number,
  opts?: { boldFirstColumn?: boolean; head?: [string, string] },
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  autoTable(doc, {
    startY,
    margin: { left: MARGIN, right: MARGIN },
    head: [opts?.head ?? ["Item", "What it means / what to fix"]],
    body: rows.map(([item, meaning]) => [safeText(item), safeText(meaning)]),
    columnStyles: {
      0: { cellWidth: 150 },
      // No width on the last column: it takes the leftover space,
      // so the table always fits the page exactly.
    },
    styles: {
      font: "helvetica",
      fontSize: 9.5,
      cellPadding: 5,
      valign: "top",
      overflow: "linebreak",
      textColor: SLATE_700,
    },
    headStyles: {
      fillColor: NAVY_900,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9.5,
    },
    alternateRowStyles: { fillColor: ROW_ALT },
    didParseCell: (data) => {
      if (
        opts?.boldFirstColumn &&
        data.section === "body" &&
        data.column.index === 0
      ) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.textColor = NAVY_900;
      }
    },
    // Gold line under the header row.
    didDrawCell: (data) => {
      if (data.cell.section === "head" && data.column.index === 0) {
        doc.setDrawColor(...GOLD_500);
        doc.setLineWidth(2);
        doc.line(
          MARGIN,
          data.cell.y + data.cell.height,
          pageWidth - MARGIN,
          data.cell.y + data.cell.height,
        );
      }
    },
  });
  return (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY;
}

/** Build the professional "Paperwork check report" PDF for one saved check. */
export function buildCheckReportPdf(check: SavedCheck): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // --- Header band (navy, full width) ---
  doc.setFillColor(...NAVY_950);
  doc.rect(0, 0, pageWidth, 92, "F");
  doc.setTextColor(...GOLD_400);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("JUMCART TRADE", MARGIN, 27, { charSpace: 1.5 });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("Paperwork check report", MARGIN, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GOLD_400);
  doc.text(`Report ${reportRef(check.date)}`, MARGIN, 70);
  doc.setTextColor(220, 220, 220);
  doc.text(formatDateTime(check.date), pageWidth - MARGIN, 27, {
    align: "right",
  });
  doc.setTextColor(...GOLD_400);
  doc.text(
    "Jumcart is part of P. Gonze Consultancy",
    pageWidth - MARGIN,
    43,
    { align: "right" },
  );
  // Gold rule under the band.
  doc.setFillColor(...GOLD_500);
  doc.rect(0, 92, pageWidth, 3, "F");

  let y = 124;
  const findings = check.findings ?? [];
  const fixes = findings.filter((f) => f.result === "fix");
  const flags = findings.filter((f) => f.result === "flag");
  const passes = findings.filter((f) => f.result === "pass");

  // --- 1. Shipment at a glance ---
  y = sectionHeading(doc, "Shipment at a glance", y);
  const quantity = (check.quantity ?? "").trim()
    ? `${(check.quantity ?? "").trim()}${(check.unit ?? "").trim() ? ` ${(check.unit ?? "").trim()}` : ""}`
    : "—";
  const declaredValue = (check.declaredValue ?? "").trim()
    ? `${(check.declaredValue ?? "").trim()}${(check.currency ?? "").trim() ? ` ${(check.currency ?? "").trim()}` : ""}`
    : "—";
  const glanceRows: Array<[string, string]> = [
    ["Goods", valueOrDash(check.goods)],
    ["HS code", check.hsCode ? `HS ${check.hsCode}` : "—"],
    ["Corridor", valueOrDash(check.corridor)],
    ["Origin", valueOrDash(check.originCountry)],
    ["Destination", valueOrDash(check.destinationCountry)],
    ["Exporter", valueOrDash(check.exporterName)],
    ["Importer", valueOrDash(check.importerName)],
    ["Quantity", quantity],
    ["Declared value", declaredValue],
    ["Invoice no.", valueOrDash(check.invoiceNumber)],
    ["Packing list ref.", valueOrDash(check.packingListRef)],
  ];
  y = findingTable(doc, glanceRows, y, {
    boldFirstColumn: true,
    head: ["Item", "Details"],
  });
  y += 22;

  // --- 2. Where you stand ---
  y = sectionHeading(doc, "Where you stand", y);
  const verdictColor =
    check.fixCount > 0 ? RED_700 : check.flagCount > 0 ? GOLD_700 : GREEN_700;
  y = ensureSpace(doc, y, 60);
  doc.setFillColor(...BOX_FILL);
  doc.roundedRect(MARGIN, y, contentWidth(doc), 66, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...verdictColor);
  doc.text(safeText(check.verdict), MARGIN + 14, y + 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_700);
  doc.text(
    `${check.passCount} pass · ${check.flagCount} need a look · ${check.fixCount} need a fix`,
    MARGIN + 14,
    y + 42,
  );
  y += 66 + 14;
  const statusText =
    check.fixCount > 0
      ? "Do not file this pack yet. Fix the items below first, then run the check again."
      : check.flagCount > 0
        ? "Close — a few things need a human look before filing."
        : "Ready — everything passed. Take this report to your broker.";
  y = paragraph(doc, statusText, y, { size: 11 });
  y += 8;

  if (findings.length === 0) {
    // Older check: findings were never saved. Say so plainly and
    // skip sections 3–5; the broker steps below still follow the counts.
    y = paragraph(
      doc,
      "Full findings were not saved for this check — run it again to get the complete report.",
      y,
    );
    y += 8;
  } else {
    // --- 3. What to fix — do this first ---
    y = sectionHeading(doc, "What to fix — do this first", y);
    if (fixes.length === 0) {
      y = paragraph(doc, "Nothing to fix.", y);
      y += 8;
    } else {
      y = findingTable(
        doc,
        fixes.map((f, i) => [`${i + 1}. ${f.check}`, f.explanation]),
        y,
      );
      y += 22;
    }

    // --- 4. Needs a look ---
    y = sectionHeading(doc, "Needs a look", y);
    if (flags.length === 0) {
      y = paragraph(doc, "Nothing needs a look.", y);
      y += 8;
    } else {
      y = findingTable(
        doc,
        flags.map((f, i) => [`${i + 1}. ${f.check}`, f.explanation]),
        y,
      );
      y += 22;
    }

    // --- 5. Already passed ---
    y = sectionHeading(doc, "Already passed", y);
    if (passes.length === 0) {
      y = paragraph(doc, "Nothing passed yet.", y);
      y += 8;
    } else {
      y = findingTable(
        doc,
        passes.map((f, i) => [`${i + 1}. ${f.check}`, f.explanation]),
        y,
      );
      y += 22;
    }
  }

  // --- 6. What your broker should do next ---
  y = sectionHeading(doc, "What your broker should do next", y);
  // When no findings were saved there is no "Needs a look" section
  // in this report, so the steps must not point at it.
  const steps =
    findings.length === 0
      ? [
          "1. Run the check again to get the full findings.",
          "2. Review them with your broker, then file the pack with the clean report attached.",
        ]
      : check.fixCount > 0
        ? [
            "1. Fix the items in 'What to fix' above.",
            "2. Run the check again for a clean report.",
            "3. File the pack with the clean report attached.",
          ]
        : [
            "1. Review the items in 'Needs a look'.",
            "2. File the pack with this report attached.",
          ];
  for (const step of steps) {
    y = paragraph(doc, step, y, { size: 11 });
  }
  y += 10;

  // --- 7. Disclaimer, near the footer of the last page ---
  y = ensureSpace(doc, y, 40);
  doc.setDrawColor(...GOLD_500);
  doc.setLineWidth(1);
  doc.line(MARGIN, y, MARGIN + 34, y);
  y = paragraph(
    doc,
    "This report checks paperwork only. Your licensed broker makes the final call before filing.",
    y + 8,
    { size: 9, color: SLATE_500 },
  );

  // Footer on every page, drawn in one final pass so pages that only
  // hold plain text (no table) still get one.
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(doc, i);
  }

  doc.putTotalPages(TOTAL_PAGES);
  return doc;
}
