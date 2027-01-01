// Server-only single-use voucher store backed by Supabase `vouchers`.
// Never import from client components.

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { creditPlan } from "@/lib/profile";
import { getServiceClient } from "@/lib/supabase";
import type { Usage } from "@/lib/usage";
import type { VoucherPlan } from "@/lib/voucher";

export interface VoucherRecord {
  id: string;
  codePrefix: string;
  plan: VoucherPlan;
  checksTotal: number;
  buyerEmail: string | null;
  redeemedBy: string | null;
  redeemedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export type UserVoucherStatus = "active" | "redeemed" | "expired";

export interface UserVoucherRecord {
  id: string;
  code: string | null;
  codePrefix: string;
  plan: VoucherPlan;
  checksTotal: number;
  status: UserVoucherStatus;
  redeemedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface VoucherPreview {
  valid: boolean;
  plan?: VoucherPlan;
  checksTotal?: number;
  bulkAllowed?: boolean;
  message: string;
}

export type RedeemVoucherResult =
  | { ok: true; plan: VoucherPlan; checksTotal: number; usage: Usage }
  | { ok: false; status: number; error: string };

export function checksForVoucherPlan(plan: VoucherPlan): number {
  if (plan === "single") return 1;
  if (plan === "pack") return 5;
  return 0; // unlimited for broker / broker-monthly
}

export function normalizeVoucherCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function hashVoucherCode(code: string): string {
  return createHash("sha256")
    .update(normalizeVoucherCode(code))
    .digest("hex");
}

function voucherEncryptionKey(): Buffer {
  const secret =
    process.env.VOUCHER_ENCRYPTION_KEY ||
    process.env.ADMIN_PASSWORD ||
    process.env.AUTH_SECRET ||
    "jumcart-dev-voucher-key";
  return createHash("sha256").update(`voucher-aes:${secret}`).digest();
}

export function encryptVoucherCode(code: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", voucherEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(code, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}.${tag.toString("hex")}.${encrypted.toString("hex")}`;
}

export function decryptVoucherCode(payload: string): string | null {
  try {
    const parts = payload.split(".");
    if (parts.length !== 3) return null;
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = createDecipheriv(
      "aes-256-gcm",
      voucherEncryptionKey(),
      Buffer.from(ivHex, "hex"),
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export function generateRandomVoucherCode(): string {
  const hex = randomBytes(4).toString("hex").toUpperCase();
  return `JT-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export function voucherPlanSummary(plan: VoucherPlan): string {
  if (plan === "single") return "Single check (1 check — single use, not for bulk runs)";
  if (plan === "pack") return "5-check pack (5 checks — valid for up to 5 checks or 5 bulk packs)";
  if (plan === "broker") return "Broker plan (unlimited checks)";
  return "Broker monthly pass (30 days unlimited checks)";
}

export async function createSingleUseVoucher(params: {
  plan: VoucherPlan;
  buyerEmail?: string | null;
  expiresInDays?: number | null;
}): Promise<{ code: string; record: VoucherRecord } | null> {
  const client = getServiceClient();
  if (!client) return null;

  const code = generateRandomVoucherCode();
  const codeHash = hashVoucherCode(code);
  const codePrefix = code.slice(0, 7);
  const checksTotal = checksForVoucherPlan(params.plan);
  const buyerEmail =
    params.buyerEmail && params.buyerEmail.trim()
      ? params.buyerEmail.trim().toLowerCase()
      : null;
  const expiresAt =
    typeof params.expiresInDays === "number" &&
    Number.isFinite(params.expiresInDays) &&
    params.expiresInDays > 0
      ? new Date(Date.now() + params.expiresInDays * 86400000).toISOString()
      : null;

  const codeEncrypted = buyerEmail ? encryptVoucherCode(code) : null;

  const { data, error } = await client
    .from("vouchers")
    .insert({
      code_hash: codeHash,
      code_prefix: codePrefix,
      code_encrypted: codeEncrypted,
      plan: params.plan,
      checks_total: checksTotal,
      buyer_email: buyerEmail,
      expires_at: expiresAt,
    })
    .select(
      "id, code_prefix, plan, checks_total, buyer_email, redeemed_by, redeemed_at, expires_at, created_at",
    )
    .single();

  if (error || !data) {
    console.error("vouchers insert failed:", error?.code, error?.message);
    return null;
  }

  return {
    code,
    record: {
      id: data.id as string,
      codePrefix: data.code_prefix as string,
      plan: data.plan as VoucherPlan,
      checksTotal: data.checks_total as number,
      buyerEmail: (data.buyer_email as string | null) ?? null,
      redeemedBy: (data.redeemed_by as string | null) ?? null,
      redeemedAt: (data.redeemed_at as string | null) ?? null,
      expiresAt: (data.expires_at as string | null) ?? null,
      createdAt: data.created_at as string,
    },
  };
}

export async function listVouchers(): Promise<VoucherRecord[]> {
  const client = getServiceClient();
  if (!client) return [];

  const { data, error } = await client
    .from("vouchers")
    .select(
      "id, code_prefix, plan, checks_total, buyer_email, redeemed_by, redeemed_at, expires_at, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id as string,
    codePrefix: row.code_prefix as string,
    plan: row.plan as VoucherPlan,
    checksTotal: row.checks_total as number,
    buyerEmail: (row.buyer_email as string | null) ?? null,
    redeemedBy: (row.redeemed_by as string | null) ?? null,
    redeemedAt: (row.redeemed_at as string | null) ?? null,
    expiresAt: (row.expires_at as string | null) ?? null,
    createdAt: row.created_at as string,
  }));
}

export async function listVouchersForUser(
  userEmail: string,
): Promise<UserVoucherRecord[]> {
  const client = getServiceClient();
  const clean = userEmail.trim().toLowerCase();
  if (!client || !clean) return [];

  const { data, error } = await client
    .from("vouchers")
    .select(
      "id, code_prefix, code_encrypted, plan, checks_total, buyer_email, redeemed_by, redeemed_at, expires_at, created_at",
    )
    .or(`buyer_email.eq.${clean},redeemed_by.eq.${clean}`)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];

  const now = Date.now();
  return data.map((row) => {
    const redeemedAt = (row.redeemed_at as string | null) ?? null;
    const expiresAt = (row.expires_at as string | null) ?? null;
    const expired = !redeemedAt && expiresAt !== null && Date.parse(expiresAt) <= now;
    const status: UserVoucherStatus = redeemedAt
      ? "redeemed"
      : expired
        ? "expired"
        : "active";
    const assignedToUser =
      typeof row.buyer_email === "string" &&
      row.buyer_email.toLowerCase() === clean;
    const code =
      status === "active" &&
      assignedToUser &&
      typeof row.code_encrypted === "string"
        ? decryptVoucherCode(row.code_encrypted)
        : null;

    return {
      id: row.id as string,
      code,
      codePrefix: row.code_prefix as string,
      plan: row.plan as VoucherPlan,
      checksTotal: row.checks_total as number,
      status,
      redeemedAt,
      expiresAt,
      createdAt: row.created_at as string,
    };
  });
}

export async function inspectVoucherForUser(
  rawCode: string,
  userEmail: string,
): Promise<VoucherPreview> {
  const clean = normalizeVoucherCode(rawCode);
  if (!clean) return { valid: false, message: "Enter a voucher code." };
  const client = getServiceClient();
  if (!client) {
    return { valid: false, message: "Voucher service is unavailable." };
  }

  const codeHash = hashVoucherCode(clean);
  const { data, error } = await client
    .from("vouchers")
    .select("plan, checks_total, buyer_email, redeemed_at, expires_at")
    .eq("code_hash", codeHash)
    .maybeSingle();

  if (error || !data) {
    return {
      valid: false,
      message: "That code does not match any voucher. Check it and try again.",
    };
  }
  if (data.redeemed_at) {
    return { valid: false, message: "This voucher has already been redeemed." };
  }
  if (data.expires_at && Date.parse(data.expires_at as string) <= Date.now()) {
    return { valid: false, message: "This voucher has expired." };
  }
  if (
    data.buyer_email &&
    (data.buyer_email as string).toLowerCase() !== userEmail.toLowerCase()
  ) {
    return {
      valid: false,
      message:
        "This voucher is locked to a different email address. Sign in with the email used at purchase.",
    };
  }

  const plan = data.plan as VoucherPlan;
  const checksTotal = data.checks_total as number;
  return {
    valid: true,
    plan,
    checksTotal,
    bulkAllowed: plan !== "single",
    message: `Valid voucher: ${voucherPlanSummary(plan)}.`,
  };
}

export async function redeemVoucherForUser(
  rawCode: string,
  userEmail: string,
): Promise<RedeemVoucherResult> {
  const clean = normalizeVoucherCode(rawCode);
  if (!clean) {
    return { ok: false, status: 400, error: "Enter a voucher code." };
  }
  const client = getServiceClient();
  if (!client) {
    return { ok: false, status: 503, error: "Database is not connected." };
  }

  const email = userEmail.toLowerCase();
  const codeHash = hashVoucherCode(clean);
  const { data: existing, error: readErr } = await client
    .from("vouchers")
    .select("id, plan, checks_total, buyer_email, redeemed_at, expires_at")
    .eq("code_hash", codeHash)
    .maybeSingle();

  if (readErr || !existing) {
    return {
      ok: false,
      status: 400,
      error: "That code does not match any voucher. Check it and try again.",
    };
  }
  if (existing.redeemed_at) {
    return {
      ok: false,
      status: 400,
      error: "This voucher has already been redeemed.",
    };
  }
  if (existing.expires_at && Date.parse(existing.expires_at as string) <= Date.now()) {
    return {
      ok: false,
      status: 400,
      error: "This voucher has expired.",
    };
  }
  if (
    existing.buyer_email &&
    (existing.buyer_email as string).toLowerCase() !== email
  ) {
    return {
      ok: false,
      status: 403,
      error:
        "This voucher is locked to a different email address. Sign in with the email used at purchase.",
    };
  }

  // Atomic single-use claim: only 1 concurrent request can win redeemed_at IS NULL.
  const { data: claimed, error: claimErr } = await client
    .from("vouchers")
    .update({ redeemed_by: email, redeemed_at: new Date().toISOString() })
    .eq("id", existing.id)
    .is("redeemed_at", null)
    .select("plan, checks_total")
    .maybeSingle();

  if (claimErr || !claimed) {
    return {
      ok: false,
      status: 409,
      error: "This voucher has already been redeemed.",
    };
  }

  const plan = claimed.plan as VoucherPlan;
  const usage = await creditPlan(email, plan);
  if (!usage) {
    return {
      ok: false,
      status: 500,
      error: "Voucher claimed, but profile credit failed. Contact support.",
    };
  }

  return {
    ok: true,
    plan,
    checksTotal: claimed.checks_total as number,
    usage,
  };
}
