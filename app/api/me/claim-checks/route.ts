import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken } from "@/lib/auth";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// POST { checkIds: string[] } — claims unclaimed guest checks (email IS NULL)
// for the currently signed-in email account.
export async function POST(req: Request) {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!supabaseIsConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const rawIds = Array.isArray(body.checkIds) ? body.checkIds : [];
  const checkIds = Array.from(
    new Set(
      rawIds.filter((id): id is string => typeof id === "string" && UUID_RE.test(id)),
    ),
  ).slice(0, 20);

  if (checkIds.length === 0) {
    return NextResponse.json({ ok: true, claimed: 0 });
  }

  const client = getServiceClient();
  if (!client) {
    return NextResponse.json({ error: "Database not connected." }, { status: 503 });
  }

  const { data, error } = await client
    .from("checks")
    .update({ email: email.toLowerCase() })
    .in("id", checkIds)
    .is("email", null)
    .select("id");

  if (error) {
    console.error("claim-checks failed:", error.code, error.message);
    return NextResponse.json({ error: "Could not claim checks." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, claimed: data?.length ?? 0 });
}
