import { NextResponse } from "next/server";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { resolveSharedReport } from "@/lib/share-server";
import { supabaseIsConfigured } from "@/lib/supabase";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store, private",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

// GET /api/share/[token] — public read-only retrieval of a shared report.
export async function GET(
  req: Request,
  context: { params: { token: string } },
) {
  if (rateLimited(`share-read:${clientIp(req)}`, 60, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: SECURITY_HEADERS },
    );
  }

  if (!supabaseIsConfigured()) {
    return NextResponse.json(
      { error: "Sharing service is unavailable." },
      { status: 503, headers: SECURITY_HEADERS },
    );
  }

  const resolved = await resolveSharedReport(context.params.token ?? "");
  if (!resolved) {
    return NextResponse.json(
      { error: "This share link is invalid, revoked, or has expired." },
      { status: 404, headers: SECURITY_HEADERS },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      report: resolved.report,
      expiresAt: resolved.expiresAt,
      createdAt: resolved.createdAt,
    },
    { status: 200, headers: SECURITY_HEADERS },
  );
}
