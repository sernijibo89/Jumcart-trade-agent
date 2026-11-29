// Money in — every payment the business records, saved in this browser
// only (localStorage). No account, no database, no bank.
// Nothing here is ever invented: a payment only exists when the admin
// records it by hand, or when a voucher is redeemed / a Paystack
// checkout succeeds on this device. Until the first real payment,
// the total is $0 and the page says so plainly.
//
// Plug-in point for later: when a shared payments table exists,
// replace loadTransactions with an async reader in lib/live-data.ts
// that returns the same Transaction[] shape — the Money UI does not
// change.

import {
  BROKER_MONTHLY_PRICE,
  BROKER_PRICE,
  PACK_PRICE,
  SINGLE_PRICE,
  type Plan,
} from "./usage";

export type TransactionMethod =
  | "voucher"
  | "paystack"
  | "flutterwave"
  | "nomba"
  | "bank transfer"
  | "manual";

export type PaidPlan = "single" | "pack" | "broker" | "broker-monthly";

export interface Transaction {
  id: string;
  date: string; // ISO date string
  plan: PaidPlan;
  amount: number; // US dollars, whole dollars
  method: TransactionMethod;
  note: string;
  // Key that stops the same payment being counted twice, e.g.
  // "voucher:JT-ABCDEF" or "checkout:pack:1732838400000".
  sourceKey?: string;
}

export const TRANSACTIONS_KEY = "jumcart-trade-transactions";

export const PLAN_PRICES: Record<PaidPlan, number> = {
  single: SINGLE_PRICE,
  pack: PACK_PRICE,
  broker: BROKER_PRICE,
  "broker-monthly": BROKER_MONTHLY_PRICE,
};

export const PAID_PLANS: PaidPlan[] = [
  "single",
  "pack",
  "broker",
  "broker-monthly",
];

export function planPrice(plan: PaidPlan): number {
  return PLAN_PRICES[plan];
}

export function planName(plan: PaidPlan): string {
  if (plan === "single") return "Single check";
  if (plan === "pack") return "5-check pack";
  if (plan === "broker") return "Broker plan";
  return "Broker monthly";
}

function isPaidPlan(value: unknown): value is PaidPlan {
  return (
    typeof value === "string" &&
    (PAID_PLANS as string[]).includes(value)
  );
}

function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.date === "string" &&
    !Number.isNaN(new Date(v.date).getTime()) &&
    isPaidPlan(v.plan) &&
    typeof v.amount === "number" &&
    Number.isFinite(v.amount) &&
    v.amount >= 0 &&
    typeof v.method === "string" &&
    typeof v.note === "string" &&
    (v.sourceKey === undefined || typeof v.sourceKey === "string")
  );
}

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isTransaction);
  } catch {
    return [];
  }
}

function storeTransactions(list: Transaction[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(list));
  } catch {
    // A full or blocked store must never break the page.
  }
}

export function totalMoney(list: Transaction[]): number {
  return list.reduce((n, t) => n + t.amount, 0);
}

export function totalsByPlan(
  list: Transaction[],
): Record<PaidPlan, { count: number; total: number }> {
  const out: Record<PaidPlan, { count: number; total: number }> = {
    single: { count: 0, total: 0 },
    pack: { count: 0, total: 0 },
    broker: { count: 0, total: 0 },
    "broker-monthly": { count: 0, total: 0 },
  };
  for (const t of list) {
    out[t.plan].count += 1;
    out[t.plan].total += t.amount;
  }
  return out;
}

/**
 * Record a payment. Returns the saved transaction, or null when the
 * same payment was already recorded (same sourceKey) — so a voucher
 * redeemed twice on this device is only ever counted once.
 */
export function recordTransaction(input: {
  plan: PaidPlan;
  amount: number;
  method: TransactionMethod;
  note?: string;
  date?: string;
  sourceKey?: string;
}): Transaction | null {
  if (typeof window === "undefined") return null;
  const amount = Math.floor(input.amount);
  if (!Number.isFinite(amount) || amount < 0) return null;
  const date = input.date ?? new Date().toISOString();
  if (Number.isNaN(new Date(date).getTime())) return null;
  const list = loadTransactions();
  if (
    input.sourceKey &&
    list.some((t) => t.sourceKey === input.sourceKey)
  ) {
    return null;
  }
  const next: Transaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date,
    plan: input.plan,
    amount,
    method: input.method,
    note: (input.note ?? "").trim(),
    sourceKey: input.sourceKey,
  };
  storeTransactions([next, ...list]);
  return next;
}

export function deleteTransaction(id: string): void {
  if (typeof window === "undefined") return;
  try {
    storeTransactions(
      loadTransactions().filter((t) => t.id !== id),
    );
  } catch {
    // Ignore — deleting a payment is never critical.
  }
}
