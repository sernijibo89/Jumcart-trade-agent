// Shared jsPDF helpers for the branded PDFs (fixed papers, passed
// certificate). Same navy + gold as the check report and the
// statement. Pure module: no window or document here. The built-in
// Helvetica font has no "→" glyph, so corridors are written with
// "->" in PDFs.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const NAVY_950: [number, number, number] = [8, 20, 38];
export const NAVY_900: [number, number, number] = [11, 31, 58];
export const GOLD_500: [number, number, number] = [201, 162, 39];
export const GOLD_400: [number, number, number] = [217, 182, 74];
export const GREEN_700: [number, number, number] = [4, 120, 87];
export const GOLD_700: [number, number, number] = [146, 110, 16];
export const RED_700: [number, number, number] = [185, 28, 28];
export const SLATE_700: [number, number, number] = [51, 65, 85];
export const SLATE_500: [number, number, number] = [100, 116, 139];
export const ROW_ALT: [number, number, number] = [244, 246, 248];
export const BOX_FILL: [number, number, number] = [241, 245, 249];

export const MARGIN = 40;
export const TOTAL_PAGES = "{total_pages}";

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

export function formatLong(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatLong(d)}, ${time}`;
}

export function safeText(value: string): string {
  return value.replace(/→/g, "->");
}

export function valueOrDash(value: string | undefined): string {
  const v = (value ?? "").trim();
  return v ? safeText(v) : "—";
}

export function pageHeightOf(doc: jsPDF): number {
  return doc.internal.pageSize.getHeight();
}

export function contentWidth(doc: jsPDF): number {
  return doc.internal.pageSize.getWidth() - MARGIN * 2;
}

/** If less than `needed` points are left on the page, start a new one. */
export function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > pageHeightOf(doc) - 48) {
    doc.addPage();
    return 56;
  }
  return y;
}

/** The navy header band every Jumcart PDF carries. */
export function drawHeaderBand(
  doc: jsPDF,
  opts: { title: string; ref: string; dateLine: string },
): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY_950);
  doc.rect(0, 0, pageWidth, 92, "F");
  doc.setTextColor(...GOLD_400);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("JUMCART TRADE", MARGIN, 27, { charSpace: 1.5 });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text(opts.title, MARGIN, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GOLD_400);
  doc.text(opts.ref, MARGIN, 70);
  doc.setTextColor(220, 220, 220);
  doc.text(opts.dateLine, pageWidth - MARGIN, 27, { align: "right" });
  doc.setTextColor(...GOLD_400);
  doc.text(
    "Jumcart is part of P. Gonze Consultancy",
    pageWidth - MARGIN,
    43,
    { align: "right" },
  );
  doc.setFillColor(...GOLD_500);
  doc.rect(0, 92, pageWidth, 3, "F");
}

export function drawFooter(doc: jsPDF, pageNumber: number): void {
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

/** Draw the footer on every page, in one final pass. */
export function finishPdf(doc: jsPDF): jsPDF {
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(doc, i);
  }
  doc.putTotalPages(TOTAL_PAGES);
  return doc;
}

/** Section heading with a short gold rule. Returns the y below it. */
export function sectionHeading(
  doc: jsPDF,
  text: string,
  y: number,
): number {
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
export function paragraph(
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

/** Two-column table ("Item | Details"). Returns the y below it. */
export function twoColTable(
  doc: jsPDF,
  rows: Array<[string, string]>,
  startY: number,
  opts?: { boldFirstColumn?: boolean; head?: [string, string] },
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  autoTable(doc, {
    startY,
    margin: { left: MARGIN, right: MARGIN },
    head: [opts?.head ?? ["Item", "Details"]],
    body: rows.map(([item, meaning]) => [safeText(item), safeText(meaning)]),
    columnStyles: { 0: { cellWidth: 150 } },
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
