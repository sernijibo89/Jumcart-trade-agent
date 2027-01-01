// Server-side user profile in Supabase — the source of truth for a
// signed-in user's plan and checks. localStorage is only a mirror.
import { getServiceClient } from "@/lib/supabase";
import { createHash } from "node:crypto";
import { FREE_CHECKS, type Plan, type Usage } from "@/lib/usage";

export interface ProfileRow {
  email: string;
  free_used: number;
  paid_checks: number;
  paid_bought: number;
  plan: Plan;
  pending_plan: Plan | null;
  monthly_pass_ends: string | null;
  api_key_hash?: string | null;
  api_key_prefix?: string | null;
}

export function rowToUsage(r: ProfileRow): Usage {
  const ends = r.monthly_pass_ends ? Date.parse(r.monthly_pass_ends) : null;
  const passActive = r.plan === "broker-monthly" && ends !== null && ends > Date.now();
  return {
    freeUsed: Math.min(FREE_CHECKS, r.free_used),
    paidChecks: r.paid_checks,
    paidBought: r.paid_bought,
    plan: passActive ? "broker-monthly" : r.plan === "broker-monthly" ? "free" : r.plan,
    pendingPlan: r.pending_plan,
    justSubscribed: null,
    monthlyPassEnds: passActive ? ends : null,
  };
}

export async function getOrCreateProfile(email: string): Promise<ProfileRow | null> {
  const client = getServiceClient();
  if (!client) return null;
  const clean = email.toLowerCase();
  const { data } = await client.from("profiles").select("*").eq("email", clean).maybeSingle();
  if (data) return data as ProfileRow;
  const { data: created, error } = await client
    .from("profiles")
    .insert({ email: clean })
    .select("*")
    .single();
  if (error) {
    console.error("profile create failed:", error.code, error.message);
    return null;
  }
  return created as ProfileRow;
}

export async function saveProfile(email: string, patch: Partial<ProfileRow>): Promise<ProfileRow | null> {
  const client = getServiceClient();
  if (!client) return null;
  const { data, error } = await client
    .from("profiles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("email", email.toLowerCase())
    .select("*")
    .single();
  if (error) {
    console.error("profile save failed:", error.code, error.message);
    return null;
  }
  return data as ProfileRow;
}

/** Consume one check for a signed-in user. Uses atomic Postgres RPC when available. */
export async function consumeCheck(email: string): Promise<Usage | null> {
  const client = getServiceClient();
  if (!client) return null;
  const clean = email.toLowerCase();

  if (typeof client.rpc === "function") {
    const { data, error } = await client.rpc("consume_check_atomic", {
      p_email: clean,
    });
    if (!error) {
      const row = Array.isArray(data) ? (data[0] as ProfileRow | undefined) : (data as ProfileRow | null);
      return row ? rowToUsage(row) : null;
    }
    // Fall back only if the RPC function does not exist yet in the DB.
    if (error.code && !String(error.message ?? "").includes("consume_check_atomic")) {
      console.error("consume_check_atomic failed:", error.code, error.message);
      return null;
    }
  }

  const profile = await getOrCreateProfile(clean);
  if (!profile) return null;
  const usage = rowToUsage(profile);
  if (usage.plan === "broker" || usage.plan === "broker-monthly") return usage;
  if (usage.freeUsed < FREE_CHECKS) {
    const saved = await saveProfile(clean, { free_used: profile.free_used + 1 });
    return saved ? rowToUsage(saved) : null;
  }
  if (profile.paid_checks > 0) {
    const saved = await saveProfile(clean, { paid_checks: profile.paid_checks - 1 });
    return saved ? rowToUsage(saved) : null;
  }
  return null;
}

export async function creditPlan(email: string, plan: Plan): Promise<Usage | null> {
  const profile = await getOrCreateProfile(email);
  if (!profile) return null;
  const patch: Partial<ProfileRow> = { plan, pending_plan: null };
  if (plan === "single") {
    patch.paid_checks = profile.paid_checks + 1;
    patch.paid_bought = profile.paid_bought + 1;
  } else if (plan === "pack") {
    patch.paid_checks = profile.paid_checks + 5;
    patch.paid_bought = profile.paid_bought + 5;
  } else if (plan === "broker-monthly") {
    patch.monthly_pass_ends = new Date(Date.now() + 30 * 86400000).toISOString();
  }
  const saved = await saveProfile(email, patch);
  return saved ? rowToUsage(saved) : null;
}

export function referralCodeFor(email: string): string {
  return createHash("sha256").update(`ref:${email.toLowerCase()}`).digest("hex").slice(0, 8).toUpperCase();
}
