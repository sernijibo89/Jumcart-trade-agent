import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken } from "@/lib/auth";
import { listVouchersForUser } from "@/lib/voucher-server";

export async function GET() {
  const token = cookies().get(SESSION_COOKIE)?.value ?? "";
  const email = emailForUserToken(token);
  if (!email) {
    return NextResponse.json(
      { error: "Sign in to view your vouchers." },
      { status: 401 },
    );
  }

  const vouchers = await listVouchersForUser(email);
  return NextResponse.json({ vouchers });
}
