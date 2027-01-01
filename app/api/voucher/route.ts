import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, roleForToken } from "@/lib/auth";
import { supabaseIsConfigured } from "@/lib/supabase";
import { createSingleUseVoucher, listVouchers } from "@/lib/voucher-server";
import type { VoucherPlan } from "@/lib/voucher";

function isAdmin(): boolean {
  return roleForToken(cookies().get(SESSION_COOKIE)?.value ?? "") === "admin";
}

// GET /api/voucher — list generated vouchers and their redemption status (admin only).
export async function GET() {
  if (!isAdmin()) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }
  if (!supabaseIsConfigured()) {
    return NextResponse.json({ error: "Database not connected." }, { status: 503 });
  }
  const vouchers = await listVouchers();
  return NextResponse.json({ ok: true, vouchers });
}

// POST /api/voucher — generate a single-use random voucher code (admin only).
export async function POST(req: Request) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }
  if (!supabaseIsConfigured()) {
    return NextResponse.json({ error: "Database not connected." }, { status: 503 });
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

  const plan = body.plan;
  if (
    plan !== "single" &&
    plan !== "pack" &&
    plan !== "broker" &&
    plan !== "broker-monthly"
  ) {
    return NextResponse.json(
      { error: 'Plan must be "single", "pack", "broker" or "broker-monthly".' },
      { status: 400 },
    );
  }

  const buyerEmail =
    typeof body.buyerEmail === "string" && body.buyerEmail.trim()
      ? body.buyerEmail.trim().toLowerCase()
      : null;
  if (buyerEmail && !/.+@.+\..+/.test(buyerEmail)) {
    return NextResponse.json(
      { error: "Enter a valid buyer email or leave it blank." },
      { status: 400 },
    );
  }

  const expiresInDays =
    typeof body.expiresInDays === "number" && body.expiresInDays > 0
      ? Math.floor(body.expiresInDays)
      : null;

  const created = await createSingleUseVoucher({
    plan: plan as VoucherPlan,
    buyerEmail,
    expiresInDays,
  });

  if (!created) {
    return NextResponse.json(
      { error: "Could not create voucher. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    plan: created.record.plan,
    code: created.code,
    checksTotal: created.record.checksTotal,
    buyerEmail: created.record.buyerEmail,
    voucher: created.record,
  });
}
