import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken, roleForToken } from "@/lib/auth";
import { getOrCreateProfile, referralCodeFor, rowToUsage, saveProfile } from "@/lib/profile";
import { getServiceClient } from "@/lib/supabase";

// GET /api/me — who is signed in and what their dashboard holds.
// POST { pendingPlan } — remember a plan picked before payment.
export async function GET() {
  const token = cookies().get(SESSION_COOKIE)?.value ?? "";
  const role = roleForToken(token);
  const email = emailForUserToken(token);
  if (!role && !email) return NextResponse.json({ signedIn: false });
  if (role === "admin" && !email)
    return NextResponse.json({ signedIn: true, role: "admin" });
  const profile = email ? await getOrCreateProfile(email) : null;
  let checks: unknown[] = [];
  const client = getServiceClient();
  if (client && email) {
    const { data } = await client
      .from("checks")
      .select("corridor, hs_code, result, created_at")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(50);
    checks = data ?? [];
  }
  return NextResponse.json({
    signedIn: true,
    role: role ?? "user",
    email,
    usage: profile ? rowToUsage(profile) : null,
    apiKeyPrefix: profile?.api_key_prefix ?? null,
    referralCode: email ? referralCodeFor(email) : null,
    checks,
  });
}

export async function POST(req: Request) {
  const token = cookies().get(SESSION_COOKIE)?.value ?? "";
  const email = emailForUserToken(token);
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = (await req.json()) as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const plan = body.pendingPlan;
  if (plan !== "single" && plan !== "pack" && plan !== "broker" && plan !== "broker-monthly")
    return NextResponse.json({ error: "Bad plan." }, { status: 400 });
  await getOrCreateProfile(email);
  const saved = await saveProfile(email, { pending_plan: plan });
  return NextResponse.json({ ok: Boolean(saved), usage: saved ? rowToUsage(saved) : null });
}
