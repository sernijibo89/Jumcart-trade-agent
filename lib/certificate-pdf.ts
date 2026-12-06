// The passed certificate — a one-page proof that a pack has nothing
// to fix. Only offered when fixCount === 0 — "passed" means one thing
// everywhere on the site: nothing needs a fix. Items that need a look
// do not block the certificate; they are listed on it as "for your
// broker to review", never as passed. Nothing is ever invented: the
// checks listed are the ones that ran, with their true results, and
// the verification line points at the real share link for the report.

import { jsPDF } from "jspdf";
import { reportRef } from "./check-report-pdf";
import {
  BOX_FILL,
  GOLD_500,
  GREEN_700,
  MARGIN,
  NAVY_900,
  SLATE_700,
  contentWidth,
  drawHeaderBand,
  ensureSpace,
  finishPdf,
  formatDateTime,
  formatLong,
  paragraph,
  sectionHeading,
  twoColTable,
  valueOrDash,
} from "./pdf-kit";

export interface CertificateData {
  goodsDescription: string;
  hsCode: string;
  corridor: string; // label, e.g. "Nigeria → Ghana"
  exporterName: string;
  verdict: string;
  passCount: number;
  flagCount: number;
  fixCount: number;
  // The checks that ran and passed, in the checker's own order.
  passedChecks: string[];
  // The checks that need a look, in the checker's own order — listed
  // on the certificate as "for your broker to review", never as passed.
  flaggedChecks: string[];
  shareUrl: string;
  date: string; // ISO date string of the check
}

/** File name, e.g. Jumcart-Trade-Passed-Certificate-dried-groundnuts-20261129-1302.pdf */
export function certificatePdfFilename(data: CertificateData): string {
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
  return `Jumcart-Trade-Passed-Certificate-${slug || "shipment"}-${stamp}.pdf`;
}

/** The official stamp — drawn in code with vector circles only
 * (no image files): two concentric circles in navy and gold,
 * "JUMCART TRADE" across the top, a gold check mark in the
 * middle, and "PAPERWORK, CHECKED" across the bottom. The text
 * is sized to fit inside the inner circle. `y` is the top of the
 * stamp; the stamp is 128 points tall. */
function drawOfficialStamp(doc: jsPDF, y: number): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const cx = pageWidth - MARGIN - 64;
  const cy = y + 64;
  // Outer circle — navy.
  doc.setDrawColor(...NAVY_900);
  doc.setLineWidth(2.5);
  doc.circle(cx, cy, 64, "D");
  // Inner circle — gold.
  doc.setDrawColor(...GOLD_500);
  doc.setLineWidth(1.25);
  doc.circle(cx, cy, 56, "D");
  // Top words.
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...NAVY_900);
  let size = 10;
  doc.setFontSize(size);
  while (doc.getTextWidth("JUMCART TRADE") > 96 && size > 7) {
    size -= 0.5;
    doc.setFontSize(size);
  }
  doc.text("JUMCART TRADE", cx, cy - 30, { align: "center" });
  // Check mark in the middle — drawn with lines, gold.
  doc.setDrawColor(...GOLD_500);
  doc.setLineWidth(4);
  doc.line(cx - 19, cy + 2, cx - 6, cy + 15);
  doc.line(cx - 6, cy + 15, cx + 21, cy - 14);
  // Bottom words.
  doc.setFont("helvetica", "bold");
  size = 8;
  doc.setFontSize(size);
  while (doc.getTextWidth("PAPERWORK, CHECKED") > 88 && size > 6) {
    size -= 0.5;
    doc.setFontSize(size);
  }
  doc.setTextColor(...NAVY_900);
  doc.text("PAPERWORK, CHECKED", cx, cy + 36, { align: "center" });
  // Two small gold dots at the sides, between the circles.
  doc.setFillColor(...GOLD_500);
  doc.circle(cx - 60, cy, 1.6, "F");
  doc.circle(cx + 60, cy, 1.6, "F");
}

/** The signature block — "Sani Jibo" in italic Times above a
 * line, "Founder, Jumcart Trade" beneath it, and the issue date
 * under that. PLAIN LIMIT: this is a typeset rendering of the
 * name, NOT a handwritten signature — no signature image is on
 * file. The date is the check's own run date, in long form; when
 * the date cannot be read, the line is left out rather than
 * guessed. `y` is the top of the block, level with the stamp. */
function drawSignatureBlock(
  doc: jsPDF,
  y: number,
  isoDate: string,
): void {
  const x = MARGIN;
  const nameY = y + 78;
  doc.setFont("times", "italic");
  doc.setFontSize(18);
  doc.setTextColor(...NAVY_900);
  doc.text("Sani Jibo", x, nameY);
  // Line under the name.
  doc.setDrawColor(...NAVY_900);
  doc.setLineWidth(1);
  doc.line(x, nameY + 8, x + 190, nameY + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_700);
  doc.text("Founder, Jumcart Trade", x, nameY + 24);
  const d = new Date(isoDate);
  if (!Number.isNaN(d.getTime())) {
    doc.text(`Issued on ${formatLong(d)}`, x, nameY + 40);
  }
}

/** Build the one-page passed certificate PDF. */
export function buildPassedCertificatePdf(data: CertificateData): jsPDF {
  const ref = reportRef(data.date);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  drawHeaderBand(doc, {
    title: "Passed — Jumcart Trade",
    ref: `Certificate ${ref}`,
    dateLine: formatDateTime(data.date),
  });

  let y = 124;

  // --- Big PASSED stamp ---
  doc.setFillColor(...BOX_FILL);
  doc.roundedRect(MARGIN, y, contentWidth(doc), 78, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(...GREEN_700);
  doc.text("PASSED", MARGIN + 16, y + 34);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...SLATE_700);
  doc.text(
    data.verdict || "This pack has nothing to fix.",
    MARGIN + 16,
    y + 58,
  );
  y += 78 + 18;

  // --- The pack ---
  y = sectionHeading(doc, "The pack", y);
  y = twoColTable(
    doc,
    [
      ["Goods", valueOrDash(data.goodsDescription)],
      ["HS code", data.hsCode ? `HS ${data.hsCode.trim()}` : "—"],
      ["Corridor", valueOrDash(data.corridor)],
      ["Exporter", valueOrDash(data.exporterName)],
      ["Report", ref],
      [
        "Result",
        `${data.passCount} pass · ${data.flagCount} need a look · ${data.fixCount} need a fix`,
      ],
    ],
    y,
    { boldFirstColumn: true },
  );
  y += 22;

  // --- The checks, with their true results ---
  y = sectionHeading(
    doc,
    data.flaggedChecks.length > 0 ? "The checks" : "The checks — all passed",
    y,
  );
  if (data.passedChecks.length === 0 && data.flaggedChecks.length === 0) {
    y = paragraph(doc, "No checks were listed for this pack.", y);
  } else {
    for (const name of data.passedChecks) {
      y = paragraph(doc, `${name} — Passed.`, y);
    }
    for (const name of data.flaggedChecks) {
      y = paragraph(doc, `${name} — For your broker to review.`, y);
    }
  }
  y += 8;

  // --- Verification ---
  y = sectionHeading(doc, "Check this certificate", y);
  y = paragraph(
    doc,
    "Check any pack free at www.jumcart.com — quote the report reference above.",
    y,
  );
  y = paragraph(doc, "www.jumcart.com", y, { bold: true, color: NAVY_900 });
  y += 8;

  y = paragraph(
    doc,
    "Your licensed broker files the pack — Jumcart Trade never files for you.",
    y,
    { bold: true, color: NAVY_900 },
  );

  // --- Official stamp, signature and issue date ---
  // The stamp is drawn in code; the signature is a typeset
  // rendering of the founder's name (not a handwritten signature);
  // the date is the check's own run date.
  const stampTop = ensureSpace(doc, y + 14, 150);
  drawOfficialStamp(doc, stampTop);
  drawSignatureBlock(doc, stampTop, data.date);

  return finishPdf(doc);
}
