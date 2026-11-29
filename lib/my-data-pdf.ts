// "My data" as a branded PDF — built with jsPDF + jspdf-autotable.
// Pure module: no window or document here, so the same code runs in the
// browser (dashboard download) and in plain Node (tests). Callers decide
// how to save the file — the dashboard calls doc.save(filename).

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FREE_CHECKS,
  checksLeft,
  checksUsed,
  freeLeft,
  planLabel,
  type Usage,
} from "./usage";
import type { SavedCheck } from "./saved-checks";

// Brand colours, the same navy + gold as the site.
const NAVY_950: [number, number, number] = [8, 20, 38];
const NAVY_900: [number, number, number] = [11, 31, 58];
const GOLD_500: [number, number, number] = [201, 162, 39];
const GOLD_400: [number, number, number] = [217, 182, 74];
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

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatLong(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export interface MyDataPdfInput {
  usage: Usage | null;
  checks: SavedCheck[];
}

/** File name for the download, e.g. Jumcart-Trade-My-Data-2026-12-13.pdf */
export function myDataPdfFilename(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `Jumcart-Trade-My-Data-${y}-${m}-${d}.pdf`;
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

/** Build the branded "My checks — your data" PDF. Returns the document. */
export function buildMyDataPdf({ usage, checks }: MyDataPdfInput): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const today = new Date();

  // --- Header band (navy, full width) ---
  doc.setFillColor(...NAVY_950);
  doc.rect(0, 0, pageWidth, 78, "F");
  doc.setTextColor(...GOLD_400);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("JUMCART TRADE", MARGIN, 27, { charSpace: 1.5 });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("My checks — your data", MARGIN, 52);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(220, 220, 220);
  doc.text(`Downloaded ${formatLong(today)}`, pageWidth - MARGIN, 27, {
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

  // --- Plan summary ---
  doc.setTextColor(...NAVY_900);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Your plan", MARGIN, y);
  y += 10;

  const plan = usage ? planLabel(usage.plan) : "Free demo";
  const used = usage ? checksUsed(usage) : 0;
  const left = usage ? checksLeft(usage) : FREE_CHECKS;
  const leftText =
    usage?.plan === "broker"
      ? "Unlimited"
      : Number.isFinite(left)
        ? String(left)
        : "Unlimited";
  const freeUsed = usage ? usage.freeUsed : 0;
  const paidBought = usage ? usage.paidBought : 0;
  const summary: Array<[string, string]> = [
    ["Plan", plan],
    ["Checks used", String(used)],
    ["Checks left", leftText],
    ["Free checks used", `${freeUsed} of ${FREE_CHECKS}`],
    ["Paid checks bought", String(paidBought)],
  ];

  const boxHeight = 14 + summary.length * 18;
  doc.setFillColor(...BOX_FILL);
  doc.roundedRect(MARGIN, y, pageWidth - MARGIN * 2, boxHeight, 4, 4, "F");
  let rowY = y + 20;
  for (const [label, value] of summary) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...NAVY_900);
    doc.text(label, MARGIN + 14, rowY);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...SLATE_700);
    doc.text(value, MARGIN + 150, rowY);
    rowY += 18;
  }
  y += boxHeight + 26;

  // --- Checks table ---
  const sorted = [...checks].sort((a, b) => b.date.localeCompare(a.date));
  if (sorted.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...SLATE_700);
    doc.text("No checks yet — run your first check.", MARGIN, y);
    // No table was drawn, so the footer hook never ran — draw it here.
    drawFooter(doc, 1);
  } else {
    doc.setTextColor(...NAVY_900);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Your checks", MARGIN, y);
    autoTable(doc, {
      startY: y + 10,
      margin: { left: MARGIN, right: MARGIN },
      head: [
        ["Date", "Corridor", "Goods", "Verdict", "Pass", "Flag", "Fix"],
      ],
      body: sorted.map((c) => [
        formatShort(c.date),
        c.corridor,
        c.goods,
        c.verdict,
        String(c.passCount),
        String(c.flagCount),
        String(c.fixCount),
      ]),
      columnStyles: {
        0: { cellWidth: 62 },
        1: { cellWidth: 102 },
        2: { cellWidth: 118 },
        // No width on the Verdict column: it takes the leftover space,
        // so the table always fits the page exactly.
        4: { cellWidth: 34, halign: "center" },
        5: { cellWidth: 34, halign: "center" },
        6: { cellWidth: 38, halign: "center" },
      },
      styles: {
        font: "helvetica",
        fontSize: 9,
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
