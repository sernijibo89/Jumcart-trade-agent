// Voucher codes — server only. Never import this file from a client
// component: it reads the server secret VOUCHER_SECRET.
//
// A code is "JT-" plus the first 6 uppercase hex characters of
// SHA-256(VOUCHER_SECRET + ":" + plan). Stateless: redeeming a code just
// recomputes the possible codes and returns the match. There is one
// code per plan, and a code stays valid until the secret changes —
// single-use codes need a database, which comes with Supabase.

import { createHash } from "node:crypto";

export type VoucherPlan = "single" | "pack" | "broker" | "broker-monthly";

const VOUCHER_PLANS: VoucherPlan[] = [
  "single",
  "pack",
  "broker",
  "broker-monthly",
];

export function voucherSecret(): string {
  return process.env.VOUCHER_SECRET || process.env.ADMIN_PASSWORD || "";
}

export function voucherCode(plan: VoucherPlan, secret: string): string {
  const hash = createHash("sha256")
    .update(`${secret}:${plan}`)
    .digest("hex");
  return `JT-${hash.slice(0, 6).toUpperCase()}`;
}

export function planForVoucher(
  code: string,
  secret: string,
): VoucherPlan | null {
  const clean = code.trim().toUpperCase();
  for (const plan of VOUCHER_PLANS) {
    if (voucherCode(plan, secret) === clean) return plan;
  }
  return null;
}
