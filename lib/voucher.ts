// Voucher codes — server only. Never import this file from a client
// component: it reads the server secret VOUCHER_SECRET.
//
// A code is "JT-" plus the first 6 uppercase hex characters of
// SHA-256(VOUCHER_SECRET + ":" + plan). Stateless: redeeming a code just
// recomputes the two possible codes and returns the match. There is one
// code per plan, and a code stays valid until the secret changes —
// single-use codes need a database, which comes with Supabase.

import { createHash } from "node:crypto";

export type VoucherPlan = "pack" | "broker";

export function voucherSecret(): string {
  return process.env.VOUCHER_SECRET ?? "";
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
  if (voucherCode("pack", secret) === clean) return "pack";
  if (voucherCode("broker", secret) === clean) return "broker";
  return null;
}
