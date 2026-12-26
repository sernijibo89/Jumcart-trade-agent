import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { cleanupExpiredSharedReports } from "@/lib/share-server";
import { supabaseIsConfigured } from "@/lib/supabase";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  if (!secret) return false;
  const auth = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const a = createHash("sha256").update(auth).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

// GET/POST /api/cron/cleanup-shares — deletes expired snapshots past the 24h grace period.
async function handle(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!supabaseIsConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }
  const deleted = await cleanupExpiredSharedReports();
  return NextResponse.json({ ok: true, deleted });
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
