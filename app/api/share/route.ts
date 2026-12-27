import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken } from "@/lib/auth";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import {
  createSharedReport,
  listOwnerSharedReports,
  parseExpiryDays,
  validateReportSnapshot,
} from "@/lib/share-server";
import { supabaseIsConfigured } from "@/lib/supabase";

const SITE_URL = "https://www.jumcart.com";

function shareOrigin(req: Request): string {
  const origin = req.headers.get("origin");
  if (origin && /^https?:\/\//i.test(origin)) return origin.replace(/\/$/, "");
  return SITE_URL;
}

// GET /api/share — list share links owned by the signed-in user.
export async function GET() {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) {
    return NextResponse.json({ error: "Sign in to view your shared links." }, { status: 401 });
  }
  if (!supabaseIsConfigured()) {
    return NextResponse.json({ error: "Sharing storage is not configured." }, { status: 503 });
  }
  const links = await listOwnerSharedReports(email);
  return NextResponse.json({ ok: true, links });
}

// POST /api/share — create an opaque expiring share link for the signed-in user.
export async function POST(req: Request) {
  if (rateLimited(`share-create:${clientIp(req)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many share links created. Try again in an hour." },
      { status: 429 },
    );
  }

  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) {
    return NextResponse.json(
      { error: "Sign in with your free email account to share this report." },
      { status: 401 },
    );
  }

  if (!supabaseIsConfigured()) {
    return NextResponse.json(
      { error: "Sharing storage is not configured yet." },
      { status: 503 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const snapshot = validateReportSnapshot(body.report);
  if (!snapshot) {
    return NextResponse.json(
      { error: "Report data is invalid or too large." },
      { status: 400 },
    );
  }

  const expiresInDays = parseExpiryDays(body.expiresInDays);
  const checkId = typeof body.checkId === "string" ? body.checkId : null;

  const created = await createSharedReport({
    snapshot,
    ownerEmail: email,
    checkId,
    expiresInDays,
  });

  if (!created) {
    return NextResponse.json(
      { error: "Could not create share link. Please try again." },
      { status: 500 },
    );
  }

  const shareUrl = `${shareOrigin(req)}/share/${created.token}`;
  return NextResponse.json(
    {
      ok: true,
      id: created.id,
      shareUrl,
      expiresAt: created.expiresAt,
    },
    { status: 201 },
  );
}
