// One saved check as a branded PDF report — built with jsPDF +
// jspdf-autotable, for the broker. Pure module: no window or document
// here, so the same code runs in the browser (dashboard download) and
// in plain Node (tests). Callers decide how to save the file — the
// dashboard calls doc.save(filename).

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { SavedCheck } from "./saved-checks";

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

function resultWord(result: "pass" | "flag" | "fix"): string {
  if (result === "pass") return "Pass";
  if (result === "flag") return "Needs a look";
  return "Needs a fix";
}

function resultColor(result: "pass" | "flag" | "fix"): [number, number, number] {
  if (result === "pass") return GREEN_700;
  if (result === "flag") return GOLD_700;
  return RED_700;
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

/** Build the branded "Paperwork check report" PDF for one saved check. */
export function buildCheckReportPdf(check: SavedCheck): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // --- Header band (navy, full width) ---
  doc.setFillColor(...NAVY_950);
  doc.rect(0, 0, pageWidth, 78, "F");
  doc.setTextColor(...GOLD_400);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("JUMCART TRADE", MARGIN, 27, { charSpace: 1.5 });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("Paperwork check report", MARGIN, 52);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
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
  doc.rect(0, 78, pageWidth, 3, "F");

  let y = 108;

  // --- Details block ---
  doc.setTextColor(...NAVY_900);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("This shipment", MARGIN, y);
  y += 10;

  const details: Array<[string, string]> = [
    ["Goods", check.goods || "Untitled shipment"],
    ["Corridor", check.corridor],
    ["HS code", check.hsCode ? `HS ${check.hsCode}` : "Not given"],
    ["Date checked", formatDateTime(check.date)],
  ];
  const boxHeight = 14 + details.length * 18;
  doc.setFillColor(...BOX_FILL);
  doc.roundedRect(MARGIN, y, pageWidth - MARGIN * 2, boxHeight, 4, 4, "F");
  let rowY = y + 20;
  for (const [label, value] of details) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...NAVY_900);
    doc.text(label, MARGIN + 14, rowY);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...SLATE_700);
    doc.text(value, MARGIN + 150, rowY);
    rowY += 18;
  }
  y += boxHeight + 24;

  // --- Verdict box ---
  const verdictColor =
    check.fixCount > 0 ? RED_700 : check.flagCount > 0 ? GOLD_700 : GREEN_700;
  doc.setTextColor(...NAVY_900);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Verdict", MARGIN, y);
  y += 8;
  doc.setFillColor(...BOX_FILL);
  doc.roundedRect(MARGIN, y, pageWidth - MARGIN * 2, 52, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...verdictColor);
  doc.text(check.verdict, MARGIN + 14, y + 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_700);
  doc.text(
    `${check.passCount} pass · ${check.flagCount} need a look · ${check.fixCount} need a fix`,
    MARGIN + 14,
    y + 40,
  );
  y += 52 + 26;

  // --- Findings ---
  const findings = check.findings ?? [];
  doc.setTextColor(...NAVY_900);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("What the check found", MARGIN, y);
  if (findings.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...SLATE_700);
    doc.text(
      `${check.passCount} pass · ${check.flagCount} need a look · ${check.fixCount} need a fix.`,
      MARGIN,
      y + 22,
    );
    doc.text(
      "Full findings were not saved for this check — run it again to get the complete report.",
      MARGIN,
      y + 40,
    );
    // No table was drawn, so the footer hook never ran — draw it here.
    drawFooter(doc, 1);
  } else {
    autoTable(doc, {
      startY: y + 10,
      margin: { left: MARGIN, right: MARGIN },
      head: [["Check", "Result", "What it means / what to fix"]],
      body: findings.map((f) => [
        f.check,
        resultWord(f.result),
        f.explanation,
      ]),
      columnStyles: {
        0: { cellWidth: 140 },
        1: { cellWidth: 78 },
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
      // Colour the Result cell: green Pass, gold Needs a look,
      // red bold Needs a fix — fixes jump out at a glance.
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 1) {
          const finding = findings[data.row.index];
          if (!finding) return;
          data.cell.styles.textColor = resultColor(finding.result);
          data.cell.styles.fontStyle = "bold";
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
      // Footer on every page: brand line + email + page number.
      didDrawPage: (data) => {
        drawFooter(doc, data.pageNumber);
      },
    });
  }

  doc.putTotalPages(TOTAL_PAGES);
  return doc;
}
