import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken, roleForToken } from "@/lib/auth";
import { corridorLabel, findCorridor } from "@/lib/corridors";
import { getOrCreateProfile, referralCodeFor, rowToUsage, saveProfile } from "@/lib/profile";
import type { SavedCheck } from "@/lib/saved-checks";
import { getServiceClient } from "@/lib/supabase";

function mapServerCheck(row: Record<string, unknown>): SavedCheck | null {
  const result = row.result;
  if (!result || typeof result !== "object") return null;
  const r = result as Record<string, unknown>;
  const summary =
    r.summary && typeof r.summary === "object"
      ? (r.summary as Record<string, unknown>)
      : {};
  const input =
    r.input && typeof r.input === "object"
      ? (r.input as Record<string, unknown>)
      : {};
  const rawFindings = Array.isArray(r.findings) ? r.findings : [];
  const findings = rawFindings
    .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === "object"))
    .map((f) => ({
      check: String(f.check ?? ""),
      result: (f.result === "pass" || f.result === "flag" || f.result === "fix"
        ? f.result
        : "flag") as "pass" | "flag" | "fix",
      explanation: String(f.explanation ?? ""),
    }));

  const corridorId = typeof row.corridor === "string" ? row.corridor : "ng-gh";
  const str = (k: string) => (typeof input[k] === "string" ? (input[k] as string) : undefined);

  return {
    id: String(row.id ?? ""),
    date: typeof row.created_at === "string" ? row.created_at : new Date().toISOString(),
    corridor: corridorLabel(findCorridor(corridorId)),
    goods: str("goodsDescription") ?? "",
    hsCode: typeof row.hs_code === "string" ? row.hs_code : str("hsCode") ?? "",
    verdict: typeof summary.verdict === "string" ? summary.verdict : "",
    passCount: typeof summary.passCount === "number" ? summary.passCount : 0,
    flagCount: typeof summary.flagCount === "number" ? summary.flagCount : 0,
    fixCount: typeof summary.fixCount === "number" ? summary.fixCount : 0,
    findings,
    exporterName: str("exporterName"),
    importerName: str("importerName"),
    quantity: str("quantity"),
    unit: str("unit"),
    unitPrice: str("unitPrice"),
    packingExporterName: str("packingExporterName"),
    declaredValue: str("declaredValue"),
    currency: str("currency"),
    invoiceNumber: str("invoiceNumber"),
    packingListRef: str("packingListRef"),
    originCountry: str("originCountry"),
    destinationCountry: str("destinationCountry"),
  };
}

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
  let checks: SavedCheck[] = [];
  const client = getServiceClient();
  if (client && email) {
    const { data } = await client
      .from("checks")
      .select("id, corridor, hs_code, result, created_at")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(50);
    checks = (data ?? [])
      .map((row) => mapServerCheck(row as Record<string, unknown>))
      .filter((c): c is SavedCheck => c !== null);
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
