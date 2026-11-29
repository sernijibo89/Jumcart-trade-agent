// Read the shared checks table, for the counts (Border Truth,
// trust scores, proof counts). Server only — it uses the service
// key, which never leaves the server. When the shared table is not
// set up, it answers configured: false and the site falls back to
// the checks saved on the device. A missing table never breaks the
// page: any failure answers configured: true with no rows, and
// the reader (lib/live-data.ts) falls back to the checks on the
// device when the shared list is empty — so the counts never read
// 0 while real checks exist.

import { NextResponse } from "next/server";
import { findCorridor, corridorLabel } from "@/lib/corridors";
import type { LiveCheck } from "@/lib/live-data";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function mapRow(row: Record<string, unknown>): LiveCheck | null {
  const corridorId = asString(row.corridor);
  const result = row.result;
  if (!result || typeof result !== "object") return null;
  const r = result as Record<string, unknown>;
  const summary =
    r.summary && typeof r.summary === "object"
      ? (r.summary as Record<string, unknown>)
      : {};
  const rawFindings = Array.isArray(r.findings) ? r.findings : [];
  const findings = rawFindings
    .map((f) => {
      if (!f || typeof f !== "object") return null;
      const x = f as Record<string, unknown>;
      const res = asString(x.result);
      if (res !== "pass" && res !== "flag" && res !== "fix") return null;
      return { check: asString(x.check), result: res as "pass" | "flag" | "fix" };
    })
    .filter((f): f is { check: string; result: "pass" | "flag" | "fix" } => f !== null);
  return {
    id: String(row.id ?? ""),
    date: asString(row.created_at) || new Date().toISOString(),
    corridorId,
    corridor: corridorLabel(findCorridor(corridorId)),
    hsCode: asString(row.hs_code),
    verdict: asString(summary.verdict),
    passCount: asNumber(summary.passCount),
    flagCount: asNumber(summary.flagCount),
    fixCount: asNumber(summary.fixCount),
    findings,
    // The shared table does not carry a broker name yet.
    brokerLabel: null,
  };
}

export async function GET() {
  if (!supabaseIsConfigured()) {
    return NextResponse.json({ configured: false, checks: [] });
  }
  try {
    const client = getServiceClient();
    if (!client) {
      return NextResponse.json({ configured: true, checks: [] });
    }
    const { data, error } = await client
      .from("checks")
      .select("id, created_at, corridor, hs_code, result")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error || !data) {
      return NextResponse.json({ configured: true, checks: [] });
    }
    const checks = (data as unknown as Record<string, unknown>[])
      .map(mapRow)
      .filter((c): c is LiveCheck => c !== null);
    return NextResponse.json({ configured: true, checks });
  } catch {
    return NextResponse.json({ configured: true, checks: [] });
  }
}
