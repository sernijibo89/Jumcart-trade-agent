import { NextResponse } from "next/server";
import { SESSION_COOKIE, sessionToken } from "@/lib/auth";
import { planForVoucher, voucherSecret } from "@/lib/voucher";

// POST { code } → { ok: true, plan } or an error.
// The code is checked against the two codes the voucher secret makes.
// No database is needed for this step.
// A valid code also signs the buyer in as a user (7-day cookie), so they
// can open My dashboard without the dashboard password: the code is proof
// they paid.
export async function POST(req: Request) {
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

  const code = typeof body.code === "string" ? body.code : "";
  const plan = planForVoucher(code, secret);
  if (!plan) {
    return NextResponse.json(
      {
        error:
          "That code does not match any plan. Check the code and try again.",
      },
      { status: 400 },
    );
  }

  const res = NextResponse.json({ ok: true, plan });
  const userPassword = process.env.DASHBOARD_PASSWORD ?? "";
  if (userPassword) {
    res.cookies.set(SESSION_COOKIE, sessionToken("user", userPassword), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
  }
  return res;
}
