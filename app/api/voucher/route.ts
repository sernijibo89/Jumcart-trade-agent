import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  roleForToken,
  sessionToken,
} from "@/lib/auth";
import { voucherCode, voucherSecret, type VoucherPlan } from "@/lib/voucher";

// POST { plan: "single" | "pack" | "broker" | "broker-monthly" } → { ok: true, plan, code }.
// Admin only in practice (the admin dashboard calls it). The code is
// deterministic from the secret, so the same plan always gives the same
// code until the secret changes.
export async function POST(req: Request) {
  // Only a signed-in admin can make voucher codes.
  const token = cookies().get(SESSION_COOKIE)?.value ?? "";
  if (roleForToken(token) !== "admin") {
    return NextResponse.json(
      { error: "Sign in as admin first." },
      { status: 401 },
    );
  }

  const secret = voucherSecret();
  if (!secret) {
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

  return NextResponse.json({
    ok: true,
    plan: plan as VoucherPlan,
    code: voucherCode(plan, secret),
  });
}
