import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken } from "@/lib/auth";
import { revokeSharedReport } from "@/lib/share-server";
import { supabaseIsConfigured } from "@/lib/supabase";

// DELETE /api/share/revoke/[id] — owner-only link revocation.
export async function DELETE(
  _req: Request,
  context: { params: { id: string } },
) {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (!supabaseIsConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const revoked = await revokeSharedReport(context.params.id ?? "", email);
  if (!revoked) {
    return NextResponse.json(
      { error: "Share link not found or already revoked." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}
