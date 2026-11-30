// API keys — server only. Never import this file from a client
// component: it reads the server secret VOUCHER_SECRET, and it
// counts usage from the shared checks table.
//
// An API key IS a plan code: "JT-" plus the first 6 uppercase hex
// characters of SHA-256(VOUCHER_SECRET + ":" + plan) — the exact
// same code the voucher generator makes (lib/voucher.ts). One key
// per plan, and a key stays valid until the secret changes.
//
// One difference from vouchers: there is also a "free" key, for the
// 5 free API checks. "free" is deliberately NOT a voucher plan —
// the voucher redeem route must never accept it, because redeeming
// it would credit nothing. The free key is for the API only, and
// the docs say so plainly.
//
// Usage counting: a check run through the API is saved in the shared
// checks table with the key's hash (never the key itself) tucked
// inside the saved result, so the count is real rows, not a guess.
// When Supabase is not set up, counting falls back to a small
// in-memory map — best effort only. It resets when the server
// restarts, and on serverless hosting it may not see every call, so
// the docs say plainly that counting needs Supabase.
//
// The free key is shared: one code for every free API user, so its
// 5 checks are 5 in total, first come first served. The docs say so.

import { createHash } from "node:crypto";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";
import {
  BROKER_MONTHLY_DAYS,
  FREE_CHECKS,
  PACK_CHECKS,
  SINGLE_CHECKS,
  type Plan,
} from "@/lib/usage";
import { voucherCode, type VoucherPlan } from "@/lib/voucher";

export type ApiKeyPlan = "free" | VoucherPlan;

export const API_KEY_PLANS: ApiKeyPlan[] = [
  "free",
  "single",
  "pack",
  "broker",
  "broker-monthly",
];

/** Checks a key gives this plan, or null when it matches nothing. */
export const API_KEY_LIMITS: Record<
  ApiKeyPlan,
  { checks: number | null; monthlyDays: number | null }
> = {
  free: { checks: FREE_CHECKS, monthlyDays: null },
  single: { checks: SINGLE_CHECKS, monthlyDays: null },
  pack: { checks: PACK_CHECKS, monthlyDays: null },
  broker: { checks: null, monthlyDays: null },
  "broker-monthly": { checks: null, monthlyDays: BROKER_MONTHLY_DAYS },
};

export function apiKeyLabel(plan: ApiKeyPlan): string {
  if (plan === "free") return "Free — 5 checks";
  if (plan === "single") return "Single check — $10";
  if (plan === "pack") return "Pack of 5 — $39";
  if (plan === "broker") return "Broker — $49 per cleared shipment";
  return "Broker monthly — $199 for 30 days";
}

/** One line that says what the key allows, in plain words. */
export function apiKeyLimitLine(plan: ApiKeyPlan): string {
  const limit = API_KEY_LIMITS[plan];
  if (plan === "broker-monthly")
    return "Unlimited checks for 30 days, from the first check.";
  if (plan === "broker") return "Unlimited checks.";
  return `${limit.checks} check${limit.checks === 1 ? "" : "s"} in total.`;
}

/** The key for a plan. Paid plans reuse the voucher code exactly. */
export function apiKeyForPlan(plan: ApiKeyPlan, secret: string): string {
  if (plan === "free") {
    const hash = createHash("sha256")
      .update(`${secret}:free`)
      .digest("hex");
    return `JT-${hash.slice(0, 6).toUpperCase()}`;
  }
  return voucherCode(plan, secret);
}

/** The plan a key belongs to, or null when it matches no plan. */
export function apiPlanForKey(
  key: string,
  secret: string,
): ApiKeyPlan | null {
  const clean = key.trim().toUpperCase();
  for (const plan of API_KEY_PLANS) {
    if (apiKeyForPlan(plan, secret) === clean) return plan;
  }
  return null;
}

/** A short hash of a key, for counting. The key itself is never stored. */
export function apiKeyHash(key: string): string {
  return createHash("sha256").update(key.trim().toUpperCase()).digest("hex").slice(0, 12);
}

export interface ApiUsage {
  count: number;
  /** When the first check with this key ran, as epoch milliseconds, or null. */
  firstSeen: number | null;
  /** True when the count comes from the shared table. False = best-effort memory. */
  counted: boolean;
}

// In-memory fallback. Best effort only — see the header note.
const memUsage = new Map<string, { count: number; firstSeen: number }>();

/**
 * Count checks run with one key. One shared-table read serves every
 * key: the rows are filtered in code, the same way /api/live-checks
 * does it. The table is capped at the last 500 rows, so for a
 * broker-monthly key the first-seen date is the oldest match inside
 * that window — good enough for a 30-day pass, and the docs say the
 * counting is best-effort until the table grows a proper key column.
 */
export async function countAllApiUsage(): Promise<{
  counted: boolean;
  byHash: Map<string, ApiUsage>;
}> {
  if (!supabaseIsConfigured()) {
    const byHash = new Map<string, ApiUsage>();
    memUsage.forEach((entry, hash) => {
      byHash.set(hash, {
        count: entry.count,
        firstSeen: entry.firstSeen,
        counted: false,
      });
    });
    return { counted: false, byHash };
  }
  try {
    const client = getServiceClient();
    if (!client) return { counted: false, byHash: new Map() };
    const { data, error } = await client
      .from("checks")
      .select("created_at, result")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error || !data) return { counted: true, byHash: new Map() };
    const byHash = new Map<string, ApiUsage>();
    for (const row of data as unknown as Record<string, unknown>[]) {
      const result = row.result;
      if (!result || typeof result !== "object") continue;
      const hash = (result as Record<string, unknown>).apiKeyHash;
      if (typeof hash !== "string" || !hash) continue;
      const when = Date.parse(String(row.created_at ?? ""));
      const seen = Number.isFinite(when) ? when : Date.now();
      const entry = byHash.get(hash) ?? {
        count: 0,
        firstSeen: seen,
        counted: true,
      };
      entry.count += 1;
      if (entry.firstSeen === null || seen < entry.firstSeen)
        entry.firstSeen = seen;
      byHash.set(hash, entry);
    }
    return { counted: true, byHash };
  } catch {
    return { counted: true, byHash: new Map() };
  }
}

/** Count checks run with one key. */
export async function countApiUsage(keyHash: string): Promise<ApiUsage> {
  const { counted, byHash } = await countAllApiUsage();
  const found = byHash.get(keyHash);
  if (found) return found;
  return { count: 0, firstSeen: null, counted };
}

/** Record one check in the in-memory fallback. Call only when the
 * shared table is not set up — when it is, the saved row IS the record. */
export function recordApiUsageInMemory(keyHash: string): void {
  const entry = memUsage.get(keyHash);
  if (entry) {
    entry.count += 1;
  } else {
    memUsage.set(keyHash, { count: 1, firstSeen: Date.now() });
  }
}

/** True when a broker-monthly pass that started at firstSeen has ended. */
export function monthlyPassEnded(firstSeen: number | null): boolean {
  if (firstSeen === null) return false;
  return Date.now() - firstSeen > BROKER_MONTHLY_DAYS * 24 * 60 * 60 * 1000;
}
