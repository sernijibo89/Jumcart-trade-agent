// The passed certificate — a one-page proof that a pack passed all
// its checks. Only offered when every finding passed; the page that
// calls this decides that, and this builder only lists what it is
// given. Nothing is ever invented: the 7 checks listed are the ones
// that ran and passed, and the verification line points at the real
// share link for the report.

import { jsPDF } from "jspdf";
import { reportRef } from "./check-report-pdf";
import {
  BOX_FILL,
  GREEN_700,
  MARGIN,
  NAVY_900,
  SLATE_700,
  contentWidth,
  drawHeaderBand,
  finishPdf,
  formatDateTime,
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
  shareUrl: string;
  date: string; // ISO date string of the check
}

/**
 * File name, e.g. Jumcart-Trade-Passed-Certificate-dried-groundnuts-20261129-1302.pdf
 */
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
    data.verdict || "This pack passed every check.",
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

  // --- The checks that passed ---
  y = sectionHeading(doc, "The checks — all passed", y);
  if (data.passedChecks.length === 0) {
    y = paragraph(doc, "No checks were listed for this pack.", y);
  } else {
    for (const name of data.passedChecks) {
      y = paragraph(doc, `${name} — Passed.`, y);
    }
  }
  y += 8;

  // --- Verification ---
  y = sectionHeading(doc, "Check this certificate", y);
  y = paragraph(
    doc,
    "Anyone can open the full report behind this certificate at the link below.",
    y,
  );
  y = paragraph(doc, data.shareUrl, y, { bold: true, color: NAVY_900 });
  y += 8;

  y = paragraph(
    doc,
    "Your licensed broker files the pack — Jumcart Trade never files for you.",
    y,
    { bold: true, color: NAVY_900 },
  );

  return finishPdf(doc);
}
