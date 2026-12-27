// Server-only secure report sharing helpers.
// Never import this module from client components: it uses node:crypto
// and the Supabase service-role client.

import { createHash, randomBytes } from "node:crypto";
import type { SavedCheck, SavedFinding } from "@/lib/saved-checks";
import { getServiceClient } from "@/lib/supabase";

export type ShareExpiryDays = 7 | 14 | 30;
export const DEFAULT_SHARE_EXPIRY_DAYS: ShareExpiryDays = 14;
const ALLOWED_EXPIRY_DAYS: ShareExpiryDays[] = [7, 14, 30];
const MAX_SNAPSHOT_BYTES = 64 * 1024;
const GRACE_PERIOD_MS = 24 * 60 * 60 * 1000;

export interface SharedReportSummary {
  id: string;
  checkId: string | null;
  goods: string;
  corridor: string;
  verdict: string;
  expiresAt: string;
  revokedAt: string | null;
  viewCount: number;
  lastViewedAt: string | null;
  createdAt: string;
}

export interface ResolvedSharedReport {
  report: SavedCheck;
  expiresAt: string;
  createdAt: string;
}

/** Generate a 256-bit cryptographically random opaque token and its SHA-256 hex digest. */
export function generateShareToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashShareToken(token) };
}

/** Deterministic SHA-256 hex digest of a raw share token. */
export function hashShareToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Validate token format (43-char base64url from 32 random bytes). */
export function isValidTokenFormat(token: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

/** Normalize requested expiration days to 7, 14, or 30 (default 14). */
export function parseExpiryDays(raw: unknown): ShareExpiryDays {
  if (typeof raw === "number" && (ALLOWED_EXPIRY_DAYS as number[]).includes(raw)) {
    return raw as ShareExpiryDays;
  }
  return DEFAULT_SHARE_EXPIRY_DAYS;
}

function isFinding(v: unknown): v is SavedFinding {
  if (!v || typeof v !== "object") return false;
  const f = v as Record<string, unknown>;
  return (
    typeof f.check === "string" &&
    (f.result === "pass" || f.result === "flag" || f.result === "fix") &&
    typeof f.explanation === "string"
  );
}

function optStr(obj: Record<string, unknown>, key: string): string | undefined {
  return typeof obj[key] === "string" ? (obj[key] as string) : undefined;
}

/** Validate and sanitize an incoming report payload into an immutable SavedCheck snapshot. */
export function validateReportSnapshot(raw: unknown): SavedCheck | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (
    typeof v.corridor !== "string" ||
    typeof v.goods !== "string" ||
    typeof v.hsCode !== "string" ||
    typeof v.verdict !== "string" ||
    typeof v.passCount !== "number" ||
    !Number.isFinite(v.passCount) ||
    typeof v.flagCount !== "number" ||
    !Number.isFinite(v.flagCount) ||
    typeof v.fixCount !== "number" ||
    !Number.isFinite(v.fixCount)
  ) {
    return null;
  }

  let findings: SavedFinding[] | undefined;
  if (v.findings !== undefined) {
    if (!Array.isArray(v.findings) || !v.findings.every(isFinding)) {
      return null;
    }
    findings = v.findings.map((f) => ({
      check: f.check,
      result: f.result,
      explanation: f.explanation,
    }));
  }

  const snapshot: SavedCheck = {
    id: typeof v.id === "string" && v.id.trim() ? v.id : "shared",
    date:
      typeof v.date === "string" && !Number.isNaN(Date.parse(v.date))
        ? v.date
        : new Date().toISOString(),
    corridor: v.corridor,
    goods: v.goods,
    hsCode: v.hsCode,
    verdict: v.verdict,
    passCount: Math.max(0, Math.floor(v.passCount)),
    flagCount: Math.max(0, Math.floor(v.flagCount)),
    fixCount: Math.max(0, Math.floor(v.fixCount)),
    ...(findings ? { findings } : {}),
    ...(optStr(v, "exporterName") !== undefined ? { exporterName: optStr(v, "exporterName") } : {}),
    ...(optStr(v, "importerName") !== undefined ? { importerName: optStr(v, "importerName") } : {}),
    ...(optStr(v, "quantity") !== undefined ? { quantity: optStr(v, "quantity") } : {}),
    ...(optStr(v, "unit") !== undefined ? { unit: optStr(v, "unit") } : {}),
    ...(optStr(v, "unitPrice") !== undefined ? { unitPrice: optStr(v, "unitPrice") } : {}),
    ...(optStr(v, "packingExporterName") !== undefined
      ? { packingExporterName: optStr(v, "packingExporterName") }
      : {}),
    ...(optStr(v, "declaredValue") !== undefined
      ? { declaredValue: optStr(v, "declaredValue") }
      : {}),
    ...(optStr(v, "currency") !== undefined ? { currency: optStr(v, "currency") } : {}),
    ...(optStr(v, "invoiceNumber") !== undefined
      ? { invoiceNumber: optStr(v, "invoiceNumber") }
      : {}),
    ...(optStr(v, "packingListRef") !== undefined
      ? { packingListRef: optStr(v, "packingListRef") }
      : {}),
    ...(optStr(v, "originCountry") !== undefined
      ? { originCountry: optStr(v, "originCountry") }
      : {}),
    ...(optStr(v, "destinationCountry") !== undefined
      ? { destinationCountry: optStr(v, "destinationCountry") }
      : {}),
  };

  if (Buffer.byteLength(JSON.stringify(snapshot), "utf8") > MAX_SNAPSHOT_BYTES) {
    return null;
  }
  return snapshot;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Create an opaque expiring share link owned by `ownerEmail`. */
export async function createSharedReport(params: {
  snapshot: SavedCheck;
  ownerEmail: string;
  checkId?: string | null;
  expiresInDays?: ShareExpiryDays;
}): Promise<{ id: string; token: string; expiresAt: string } | null> {
  const client = getServiceClient();
  if (!client) return null;

  const { token, tokenHash } = generateShareToken();
  const days = params.expiresInDays ?? DEFAULT_SHARE_EXPIRY_DAYS;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  const checkId =
    typeof params.checkId === "string" && UUID_RE.test(params.checkId)
      ? params.checkId
      : null;

  const { data, error } = await client
    .from("shared_reports")
    .insert({
      check_id: checkId,
      token_hash: tokenHash,
      owner_email: params.ownerEmail.toLowerCase(),
      report_snapshot: params.snapshot,
      expires_at: expiresAt,
    })
    .select("id, expires_at")
    .single();

  if (error || !data) {
    console.error("shared_reports insert failed:", error?.code, error?.message);
    return null;
  }

  return {
    id: data.id as string,
    token,
    expiresAt: data.expires_at as string,
  };
}

/** Resolve a public share token if valid, unrevoked, and unexpired. */
export async function resolveSharedReport(
  token: string,
): Promise<ResolvedSharedReport | null> {
  if (!isValidTokenFormat(token)) return null;
  const client = getServiceClient();
  if (!client) return null;

  const tokenHash = hashShareToken(token);
  const nowIso = new Date().toISOString();

  const { data, error } = await client
    .from("shared_reports")
    .select("id, report_snapshot, expires_at, revoked_at, view_count, created_at")
    .eq("token_hash", tokenHash)
    .is("revoked_at", null)
    .gt("expires_at", nowIso)
    .maybeSingle();

  if (error || !data) return null;

  const nextViews = typeof data.view_count === "number" ? data.view_count + 1 : 1;
  await client
    .from("shared_reports")
    .update({ view_count: nextViews, last_viewed_at: nowIso })
    .eq("id", data.id);

  return {
    report: data.report_snapshot as SavedCheck,
    expiresAt: data.expires_at as string,
    createdAt: data.created_at as string,
  };
}

/** List share links owned by `ownerEmail` (never returns token_hash). */
export async function listOwnerSharedReports(
  ownerEmail: string,
): Promise<SharedReportSummary[]> {
  const client = getServiceClient();
  if (!client) return [];

  const { data, error } = await client
    .from("shared_reports")
    .select("id, check_id, report_snapshot, expires_at, revoked_at, view_count, last_viewed_at, created_at")
    .eq("owner_email", ownerEmail.toLowerCase())
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((row) => {
    const snap = (row.report_snapshot ?? {}) as Record<string, unknown>;
    return {
      id: row.id as string,
      checkId: (row.check_id as string | null) ?? null,
      goods: typeof snap.goods === "string" ? snap.goods : "",
      corridor: typeof snap.corridor === "string" ? snap.corridor : "",
      verdict: typeof snap.verdict === "string" ? snap.verdict : "",
      expiresAt: row.expires_at as string,
      revokedAt: (row.revoked_at as string | null) ?? null,
      viewCount: typeof row.view_count === "number" ? row.view_count : 0,
      lastViewedAt: (row.last_viewed_at as string | null) ?? null,
      createdAt: row.created_at as string,
    };
  });
}

/** Revoke a share link if and only if it belongs to `ownerEmail`. */
export async function revokeSharedReport(
  id: string,
  ownerEmail: string,
): Promise<boolean> {
  if (!UUID_RE.test(id)) return false;
  const client = getServiceClient();
  if (!client) return false;

  const { data, error } = await client
    .from("shared_reports")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("owner_email", ownerEmail.toLowerCase())
    .is("revoked_at", null)
    .select("id");

  if (error || !data) return false;
  return data.length > 0;
}

/** Delete expired snapshots past the 24-hour grace period. */
export async function cleanupExpiredSharedReports(): Promise<number> {
  const client = getServiceClient();
  if (!client) return 0;

  const cutoffIso = new Date(Date.now() - GRACE_PERIOD_MS).toISOString();
  const { data, error } = await client
    .from("shared_reports")
    .delete()
    .lt("expires_at", cutoffIso)
    .select("id");

  if (error || !data) {
    console.error("shared_reports cleanup failed:", error?.code, error?.message);
    return 0;
  }
  return data.length;
}
