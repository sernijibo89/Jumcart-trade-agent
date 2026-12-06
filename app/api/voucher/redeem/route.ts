import { NextResponse } from "next/server";
import { SESSION_COOKIE, emailForUserToken, sessionToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { creditPlan } from "@/lib/profile";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { planForVoucher, voucherSecret } from "@/lib/voucher";

// POST { code } → { ok: true, plan } or an error.
// The code is checked against the two codes the voucher secret makes.
// No database is needed for this step.
// A valid code also signs the buyer in as a user (7-day cookie), so they
// can open My dashboard without the dashboard password: the code is proof
// they paid.
export async function POST(req: Request) {
  if (rateLimited(`voucher:${clientIp(req)}`, 20, 15 * 60 * 1000))
    return NextResponse.json({ error: "Too many tries. Wait 15 minutes." }, { status: 429 });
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

  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  const usage = email ? await creditPlan(email, plan) : null;
  const res = NextResponse.json({ ok: true, plan, usage });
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
