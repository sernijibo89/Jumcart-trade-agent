import { NextResponse } from "next/server";
import { SAMPLE_REPORT_PDF_BASE64 } from "@/lib/sample-report";

/** Serves the 1-page sample check report PDF (broken groundnuts file). */
export async function GET() {
  const bytes = Buffer.from(SAMPLE_REPORT_PDF_BASE64, "base64");
  return new NextResponse(bytes, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition":
        'attachment; filename="Jumcart-Trade-Sample-Report.pdf"',
      "content-length": String(bytes.length),
      "cache-control": "public, max-age=86400",
    },
  });
}
