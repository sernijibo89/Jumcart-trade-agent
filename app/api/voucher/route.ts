import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, roleForToken } from "@/lib/auth";
function isAdmin(): boolean {
  return roleForToken(cookies().get(SESSION_COOKIE)?.value ?? "") === "admin";
}

import { voucherCode, voucherSecret, type VoucherPlan } from "@/lib/voucher";

// POST { plan: "single" | "pack" | "broker" | "broker-monthly" } → { ok: true, plan, code }.
// The code is deterministic from the secret, so the same plan always
// gives the same code until the secret changes.
// Sign-in wall PAUSED 29 Nov 2026 — anyone can make a voucher code
// while the wall is down. When the wall returns, restore the
// admin-session check here (the old version is in git history).
export async function POST(req: Request) {
  if (!isAdmin()) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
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
