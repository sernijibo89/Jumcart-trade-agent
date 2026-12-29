import { describe, expect, it, vi, afterEach } from "vitest";
import {
  buildCheckReportPdf,
  checkReportPdfFilename,
  reportRef,
} from "@/lib/check-report-pdf";
import {
  buildPassedCertificatePdf,
  certificatePdfFilename,
} from "@/lib/certificate-pdf";
import {
  buildFixedPapersPdf,
  fixedPapersPdfFilename,
} from "@/lib/fixed-papers-pdf";
import { stuckCostUsd, stuckDaysSince, stuckText } from "@/lib/stuck-clock";
import type { SavedCheck } from "@/lib/saved-checks";

const SAMPLE_CHECK: SavedCheck = {
  id: "chk-1",
  date: "2026-12-26T10:30:00.000Z",
  corridor: "Nigeria → Ghana",
  goods: "Dried groundnuts, 50kg bags",
  hsCode: "120242",
  verdict: "Check with your broker — a few things need a human look.",
  passCount: 5,
  flagCount: 2,
  fixCount: 0,
  findings: [
    { check: "HS code", result: "pass", explanation: "Valid agro HS code." },
    {
      check: "Documents for Nigeria to Ghana",
      result: "flag",
      explanation: "Broker must tick off originals.",
    },
  ],
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
  quantity: "25000",
  unit: "kg",
  unitPrice: "0.50",
  packingExporterName: "Green Harvest Agro Ltd",
  declaredValue: "12500",
  currency: "USD",
  invoiceNumber: "INV-2026-014",
  packingListRef: "PL-2026-014",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
};

describe("PDF generators (Node environment)", () => {
  it("builds non-empty Check Report PDF and deterministic filename/ref", () => {
    const doc = buildCheckReportPdf(SAMPLE_CHECK);
    const bytes = doc.output("arraybuffer").byteLength;
    expect(bytes).toBeGreaterThan(1000);
    expect(reportRef("2026-12-26T10:30:00.000Z")).toMatch(/^JT-\d{8}-\d{4}$/);
    expect(checkReportPdfFilename(SAMPLE_CHECK)).toMatch(
      /^Jumcart-Trade-Check-Report-dried-groundnuts-50kg-bags-\d{8}-\d{4}\.pdf$/,
    );
  });

  it("builds non-empty Passed Certificate PDF", () => {
    const certData = {
      goodsDescription: "Dried groundnuts",
      hsCode: "120242",
      corridor: "Nigeria → Ghana",
      exporterName: "Green Harvest Agro Ltd",
      verdict: SAMPLE_CHECK.verdict,
      passCount: 5,
      flagCount: 2,
      fixCount: 0,
      passedChecks: ["HS code", "Names match on both documents"],
      flaggedChecks: ["Documents for Nigeria to Ghana"],
      shareUrl: "https://www.jumcart.com/share/test-token",
      date: SAMPLE_CHECK.date,
    };
    const doc = buildPassedCertificatePdf(certData);
    expect(doc.output("arraybuffer").byteLength).toBeGreaterThan(1000);
    expect(certificatePdfFilename(certData)).toMatch(
      /^Jumcart-Trade-Passed-Certificate-dried-groundnuts-\d{8}-\d{4}\.pdf$/,
    );
  });

  it("builds non-empty Fixed Papers PDF", () => {
    const fixedData = {
      exporterName: "Green Harvest Agro Ltd",
      importerName: "Accra Foods Ltd",
      packingExporterName: "Green Harvest Trading Co",
      goodsDescription: "Dried groundnuts",
      hsCode: "120242",
      declaredValue: "12500",
      currency: "USD",
      quantity: "25000",
      unit: "kg",
      unitPrice: "0.80",
      originCountry: "Nigeria",
      destinationCountry: "Ghana",
      invoiceNumber: "INV-2026-014",
      packingListRef: "PL-2026-014",
      corridor: "Nigeria → Ghana",
      verdict: "Fix first — do not file this pack yet.",
      passCount: 4,
      flagCount: 1,
      fixCount: 1,
      findings: [
        { check: "Names match on both documents", result: "fix" as const },
      ],
      date: SAMPLE_CHECK.date,
    };
    const doc = buildFixedPapersPdf(fixedData);
    expect(doc.output("arraybuffer").byteLength).toBeGreaterThan(1000);
    expect(fixedPapersPdfFilename(fixedData)).toMatch(
      /^Jumcart-Trade-Fixed-Papers-dried-groundnuts-\d{8}-\d{4}\.pdf$/,
    );
  });
});

describe("lib/stuck-clock", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("computes stuck days, demurrage cost, and plain-word text", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-29T12:00:00Z"));

    expect(stuckDaysSince(undefined)).toBeNull();
    expect(stuckDaysSince("2026-12-30")).toBeNull(); // future date
    expect(stuckDaysSince("2026-12-26")).toBe(3);
    expect(stuckCostUsd(3)).toBe(375);
    expect(stuckText(3)).toBe("Stuck 3 days — about $375 burning.");
    expect(stuckText(0)).toBe("Stuck today — the clock is running.");
  });
});
