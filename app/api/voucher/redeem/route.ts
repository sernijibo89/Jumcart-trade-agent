import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken } from "@/lib/auth";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { supabaseIsConfigured } from "@/lib/supabase";
import {
  inspectVoucherForUser,
  redeemVoucherForUser,
} from "@/lib/voucher-server";

// GET /api/voucher/redeem?code=... — preview voucher validity, plan, and check count.
export async function GET(req: Request) {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) {
    return NextResponse.json(
      { error: "Sign in with your email account first to check a voucher." },
      { status: 401 },
    );
  }
  if (!supabaseIsConfigured()) {
    return NextResponse.json(
      { error: "Voucher service is not connected." },
      { status: 503 },
    );
  }
  const url = new URL(req.url);
  const code = url.searchParams.get("code") ?? "";
  const preview = await inspectVoucherForUser(code, email);
  return NextResponse.json({ ok: preview.valid, ...preview }, { status: preview.valid ? 200 : 400 });
}

// POST /api/voucher/redeem { code } — single-use redemption tied to the signed-in email.
// Never overwrites the user's jt-auth email session cookie.
export async function POST(req: Request) {
  if (rateLimited(`voucher:${clientIp(req)}`, 20, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many tries. Wait 15 minutes." },
      { status: 429 },
    );
  }

  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) {
    return NextResponse.json(
      { error: "Sign in with your email account first to redeem a voucher." },
      { status: 401 },
    );
  }

  if (!supabaseIsConfigured()) {
    return NextResponse.json(
      { error: "Voucher codes are not ready yet." },
      { status: 503 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "The request body was not valid JSON." },
      { status: 400 },
    );
  }

  const code = typeof body.code === "string" ? body.code : "";
  const result = await redeemVoucherForUser(code, email);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    plan: result.plan,
    checksTotal: result.checksTotal,
    usage: result.usage,
  });
}
