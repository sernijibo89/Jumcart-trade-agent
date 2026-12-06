import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, roleForToken } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase";

// GET /api/admin/users — every account, admin only.
export async function GET() {
  if (roleForToken(cookies().get(SESSION_COOKIE)?.value ?? "") !== "admin")
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const client = getServiceClient();
  if (!client) return NextResponse.json({ error: "Database not connected." }, { status: 503 });
  const { data: profiles } = await client
    .from("profiles")
    .select("email, free_used, paid_checks, plan, pending_plan, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(200);
  const { data: checks } = await client
    .from("checks")
    .select("email, created_at")
    .not("email", "is", null)
    .order("created_at", { ascending: false })
    .limit(500);
  const lastCheck = new Map<string, string>();
  for (const c of checks ?? []) {
    if (c.email && !lastCheck.has(c.email)) lastCheck.set(c.email, c.created_at);
  }
  return NextResponse.json({
    ok: true,
    users: (profiles ?? []).map((p) => ({ ...p, lastCheck: lastCheck.get(p.email) ?? null })),
  });
}
