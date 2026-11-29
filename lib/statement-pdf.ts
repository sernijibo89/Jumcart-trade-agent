// Statement of payments — one branded PDF for the admin to download
// and keep, built with jsPDF + jspdf-autotable. Pure module: no window
// or document here. Same navy + gold as the check report.
// Company details are fixed and real: Jumcart Trade, www.jumcart.com,
// enquiry@jumcart.com, "Jumcart is part of P. Gonze Consultancy".
// The wordmark is styled text — there is no image logo in the deploy,
// so nothing is embedded. Nothing is ever invented: the table lists
// only the transactions passed in, and an empty period says so.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  planName,
  totalsByPlan,
  totalMoney,
  type PaidPlan,
  type Transaction,
} from "./transactions";

// Brand colours, the same navy + gold as the site and lib/check-report-pdf.ts.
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

function formatLong(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return formatLong(d);
}

// The built-in Helvetica font has no "→" glyph, so write "->" instead.
function safeText(value: string): string {
  return value.replace(/→/g, "->");
}

function money(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export function statementPdfFilename(to: string | null): string {
  const d = to ? new Date(to) : new Date();
  if (Number.isNaN(d.getTime())) return "jumcart-trade-statement.pdf";
  const p = (n: number) => String(n).padStart(2, "0");
  return `jumcart-trade-statement-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}.pdf`;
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

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > pageHeightOf(doc) - 48) {
    doc.addPage();
    return 56;
  }
  return y;
}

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

function paragraph(
  doc: jsPDF,
  text: string,
  y: number,
  opts?: {
    bold?: boolean;
    color?: [number, number, number];
    size?: number;
  },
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

function periodLabel(from: string | null, to: string | null): string {
  if (from && to) return `${formatDay(from)} to ${formatDay(to)}`;
  if (from) return `From ${formatDay(from)}`;
  if (to) return `Up to ${formatDay(to)}`;
  return "All time";
}

/**
 * Build the statement PDF. `from` / `to` are YYYY-MM-DD dates or null
 * for no bound. Only the transactions inside the period are listed.
 */
export function buildStatementPdf(
  all: Transaction[],
  from: string | null,
  to: string | null,
): jsPDF {
  const fromMs = from ? new Date(`${from}T00:00:00`).getTime() : null;
  const toMs = to ? new Date(`${to}T23:59:59`).getTime() : null;
  const rows = all
    .filter((t) => {
      const ms = new Date(t.date).getTime();
      if (Number.isNaN(ms)) return false;
      if (fromMs !== null && ms < fromMs) return false;
      if (toMs !== null && ms > toMs) return false;
      return true;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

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
  doc.text("Statement of payments", MARGIN, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GOLD_400);
  doc.text("Paperwork, checked.", MARGIN, 70);
  doc.setTextColor(220, 220, 220);
  doc.text(formatLong(new Date()), pageWidth - MARGIN, 27, {
    align: "right",
  });
  doc.setTextColor(...GOLD_400);
  doc.text(
    "Jumcart is part of P. Gonze Consultancy",
    pageWidth - MARGIN,
    43,
    { align: "right" },
  );
  doc.setFillColor(...GOLD_500);
  doc.rect(0, 92, pageWidth, 3, "F");

  let y = 124;

  // --- Company details ---
  y = sectionHeading(doc, "Company", y);
  y = paragraph(doc, "Jumcart Trade", y, { bold: true, size: 11 });
  y = paragraph(doc, "www.jumcart.com · enquiry@jumcart.com", y);
  y = paragraph(
    doc,
    "Jumcart is part of P. Gonze Consultancy. All amounts are in US dollars (USD).",
    y,
  );
  y = paragraph(doc, `Period: ${periodLabel(from, to)}`, y, { bold: true });
  y += 8;

  // --- Totals ---
  const byPlan = totalsByPlan(rows);
  const total = totalMoney(rows);
  y = sectionHeading(doc, "Totals", y);
  const planOrder: PaidPlan[] = ["single", "pack", "broker", "broker-monthly"];
  const totalRows: Array<[string, string]> = planOrder.map((p) => [
    `${planName(p)} — $${({ single: 10, pack: 39, broker: 49, "broker-monthly": 199 })[p]}`,
    `${byPlan[p].count} payment${byPlan[p].count === 1 ? "" : "s"} · ${money(byPlan[p].total)}`,
  ]);
  totalRows.push(["Total money in", money(total)]);
  y = ensureSpace(doc, y, totalRows.length * 24 + 30);
  doc.setFillColor(...BOX_FILL);
  const boxH = totalRows.length * 24 + 18;
  doc.roundedRect(MARGIN, y, contentWidth(doc), boxH, 4, 4, "F");
  totalRows.forEach(([label, value], i) => {
    const rowY = y + 20 + i * 24;
    const last = i === totalRows.length - 1;
    doc.setFont("helvetica", last ? "bold" : "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(...(last ? NAVY_900 : SLATE_700));
    doc.text(safeText(label), MARGIN + 14, rowY);
    doc.text(safeText(value), pageWidth - MARGIN - 14, rowY, {
      align: "right",
    });
    if (!last) {
      doc.setDrawColor(220, 226, 232);
      doc.setLineWidth(0.5);
      doc.line(MARGIN + 14, rowY + 8, pageWidth - MARGIN - 14, rowY + 8);
    }
  });
  y += boxH + 22;

  // --- Transactions ---
  y = sectionHeading(doc, "Payments", y);
  if (rows.length === 0) {
    y = paragraph(
      doc,
      "No payments in this period. Record a payment on the admin dashboard, or wait for a voucher to be redeemed.",
      y,
    );
  } else {
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN, right: MARGIN },
      head: [["Date", "Plan", "How they paid", "Note", "Amount"]],
      body: rows.map((t) => [
        safeText(formatDay(t.date)),
        safeText(planName(t.plan)),
        safeText(t.method),
        safeText(t.note || "—"),
        money(t.amount),
      ]),
      columnStyles: {
        0: { cellWidth: 92 },
        1: { cellWidth: 108 },
        2: { cellWidth: 92 },
        4: { cellWidth: 64, halign: "right" },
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
    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY;
    y += 22;
  }

  // --- Note ---
  y = ensureSpace(doc, y, 40);
  doc.setDrawColor(...GOLD_500);
  doc.setLineWidth(1);
  doc.line(MARGIN, y, MARGIN + 34, y);
  y = paragraph(
    doc,
    "This statement lists only payments recorded on this device. When Supabase is connected, it will list every payment from every user.",
    y + 8,
    { size: 9, color: SLATE_500 },
  );

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(doc, i);
  }

  doc.putTotalPages(TOTAL_PAGES);
  return doc;
}
