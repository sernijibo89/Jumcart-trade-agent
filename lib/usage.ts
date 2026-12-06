// Plan and check usage, saved in this browser only.
// When accounts arrive, this moves to the server.
// The free demo gives 5 checks. A single check costs $10, a pack of 5
// costs $39. The broker plan ($49 per cleared shipment) and the broker
// monthly pass ($199 for 30 days) have unlimited checks.
// A plan picked before payment is saved as pending until it is paid for.
// Prices are in US dollars — the customers are across Africa, and USD is
// the common currency. Paystack here is Naira-only, so USD checkout runs
// through a payment link (Flutterwave or Nomba), not Paystack inline.

export type Plan = "free" | "single" | "pack" | "broker" | "broker-monthly";

export interface Usage {
  freeUsed: number; // 0–5 demo checks used
  paidChecks: number; // checks left from single checks and packs
  paidBought: number; // checks bought in single checks and packs, all time
  plan: Plan;
  // A plan picked before payment. Checks are NOT credited until it is paid.
  pendingPlan: Plan | null;
  // Set when the user just picked a plan, so the dashboard can say so once.
  // The dashboard clears it after showing it.
  justSubscribed: Plan | null;
  // End of the broker monthly pass, as an epoch-milliseconds timestamp.
  // Null when the user has no monthly pass. A pass that has ended no
  // longer gives unlimited checks (see clean()).
  monthlyPassEnds: number | null;
}

export const FREE_CHECKS = 5;
export const SINGLE_CHECKS = 1;
export const SINGLE_PRICE = 10;
export const PACK_CHECKS = 5;
export const PACK_PRICE = 39;
export const BROKER_PRICE = 49;
export const BROKER_MONTHLY_PRICE = 199;
export const BROKER_MONTHLY_DAYS = 30;

export const USAGE_KEY = "jumcart-trade-usage";

const DEFAULT_USAGE: Usage = {
  freeUsed: 0,
  paidChecks: 0,
  paidBought: 0,
  plan: "free",
  pendingPlan: null,
  justSubscribed: null,
  monthlyPassEnds: null,
};

const PLANS: Plan[] = ["free", "single", "pack", "broker", "broker-monthly"];

function isPlan(value: unknown): value is Plan {
  return typeof value === "string" && (PLANS as string[]).includes(value);
}

function isUsage(value: unknown): value is Usage {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.freeUsed === "number" &&
    typeof v.paidChecks === "number" &&
    typeof v.paidBought === "number" &&
    isPlan(v.plan) &&
    (v.pendingPlan === null ||
      v.pendingPlan === undefined ||
      isPlan(v.pendingPlan)) &&
    (v.justSubscribed === null ||
      v.justSubscribed === undefined ||
      isPlan(v.justSubscribed)) &&
    (v.monthlyPassEnds === null ||
      v.monthlyPassEnds === undefined ||
      typeof v.monthlyPassEnds === "number")
  );
}

function clamp(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

function clean(raw: Usage): Usage {
  // A monthly pass that has ended falls back to the free plan. Paid
  // checks bought earlier stay, and the free checks still apply.
  const passEnds =
    typeof raw.monthlyPassEnds === "number" &&
    Number.isFinite(raw.monthlyPassEnds) &&
    raw.monthlyPassEnds > 0
      ? raw.monthlyPassEnds
      : null;
  const passActive =
    raw.plan === "broker-monthly" && passEnds !== null && passEnds > Date.now();
  return {
    freeUsed: Math.min(FREE_CHECKS, clamp(raw.freeUsed)),
    paidChecks: clamp(raw.paidChecks),
    paidBought: clamp(raw.paidBought),
    plan: passActive ? "broker-monthly" : raw.plan === "broker-monthly" ? "free" : raw.plan,
    pendingPlan:
      raw.pendingPlan === "single" ||
      raw.pendingPlan === "pack" ||
      raw.pendingPlan === "broker" ||
      raw.pendingPlan === "broker-monthly"
        ? raw.pendingPlan
        : null,
    justSubscribed: raw.justSubscribed ?? null,
    monthlyPassEnds: passActive ? passEnds : null,
  };
}

export function loadUsage(): Usage {
  if (typeof window === "undefined") return { ...DEFAULT_USAGE };
  try {
    const raw = window.localStorage.getItem(USAGE_KEY);
    if (!raw) return { ...DEFAULT_USAGE };
    const parsed: unknown = JSON.parse(raw);
    if (!isUsage(parsed)) return { ...DEFAULT_USAGE };
    return clean(parsed);
  } catch {
    return { ...DEFAULT_USAGE };
  }
}

function storeUsage(usage: Usage): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
  } catch {
    // A full or blocked browser store must never break the site.
  }
}

export function freeLeft(usage: Usage): number {
  return Math.max(0, FREE_CHECKS - usage.freeUsed);
}

/** True when the plan gives unlimited checks right now. */
export function isUnlimited(usage: Usage): boolean {
  return usage.plan === "broker" || usage.plan === "broker-monthly";
}

/** True when a broker monthly pass is live (plan set and not ended). */
export function monthlyPassActive(usage: Usage): boolean {
  return (
    usage.plan === "broker-monthly" &&
    usage.monthlyPassEnds !== null &&
    usage.monthlyPassEnds > Date.now()
  );
}

export function checksLeft(usage: Usage): number {
  if (isUnlimited(usage)) return Number.POSITIVE_INFINITY;
  return freeLeft(usage) + usage.paidChecks;
}

export function canCheck(usage: Usage): boolean {
  return isUnlimited(usage) || checksLeft(usage) > 0;
}

export function checksUsed(usage: Usage): number {
  return usage.freeUsed + (usage.paidBought - usage.paidChecks);
}

export function planLabel(plan: Plan): string {
  if (plan === "broker") return "Broker plan";
  if (plan === "broker-monthly") return "Broker monthly";
  if (plan === "pack") return "5-check pack";
  if (plan === "single") return "Single check";
  return "Free demo";
}

/** One line that names a plan and its price, in plain words. */
export function planSummary(plan: Plan): string {
  if (plan === "broker") return `Broker plan — $${BROKER_PRICE} per cleared shipment`;
  if (plan === "broker-monthly")
    return `Broker monthly — $${BROKER_MONTHLY_PRICE} for ${BROKER_MONTHLY_DAYS} days`;
  if (plan === "pack") return `5-check pack — ${PACK_CHECKS} checks for $${PACK_PRICE}`;
  if (plan === "single") return `Single check — $${SINGLE_PRICE} for 1 check`;
  return "Free demo — 5 free checks";
}

/** Use one check: free checks first, then paid checks. Unlimited plans never burn a check. */
export function useOneCheck(): Usage {
  const usage = loadUsage();
  if (isUnlimited(usage)) return usage;
  if (freeLeft(usage) > 0) {
    usage.freeUsed += 1;
  } else if (usage.paidChecks > 0) {
    usage.paidChecks -= 1;
  } else {
    return usage;
  }
  storeUsage(usage);
  return usage;
}

/** Checkout: $10 for 1 check. Called after payment succeeds. */
export function applySingleCheckout(): Usage {
  const usage = loadUsage();
  usage.plan = "single";
  usage.paidChecks += SINGLE_CHECKS;
  usage.paidBought += SINGLE_CHECKS;
  usage.pendingPlan = null;
  usage.justSubscribed = "single";
  storeUsage(usage);
  return usage;
}

/** Checkout: $39 for 5 more checks. Called after payment succeeds. */
export function applyPackCheckout(): Usage {
  const usage = loadUsage();
  usage.plan = "pack";
  usage.paidChecks += PACK_CHECKS;
  usage.paidBought += PACK_CHECKS;
  usage.pendingPlan = null;
  usage.justSubscribed = "pack";
  storeUsage(usage);
  return usage;
}

/** Checkout: broker plan, $49 per cleared shipment, unlimited checks. Called after payment succeeds. */
export function applyBrokerCheckout(): Usage {
  const usage = loadUsage();
  usage.plan = "broker";
  usage.pendingPlan = null;
  usage.justSubscribed = "broker";
  storeUsage(usage);
  return usage;
}

/**
 * Checkout: broker monthly pass, $199 for 30 days, unlimited checks.
 * Called after payment succeeds. The pass ends 30 days from now and
 * never renews itself — the broker buys it again to renew.
 */
export function applyBrokerMonthlyCheckout(): Usage {
  const usage = loadUsage();
  usage.plan = "broker-monthly";
  usage.monthlyPassEnds =
    Date.now() + BROKER_MONTHLY_DAYS * 24 * 60 * 60 * 1000;
  usage.pendingPlan = null;
  usage.justSubscribed = "broker-monthly";
  storeUsage(usage);
  return usage;
}

/**
 * Save a plan picked before payment. No checks are credited — the plan
 * only becomes active when payment succeeds (or a voucher is redeemed).
 */
export function savePendingPlan(plan: Plan): Usage {
  const usage = loadUsage();
  usage.pendingPlan = plan;
  usage.justSubscribed = plan;
  storeUsage(usage);
  return usage;
}

/** Clear a pending plan (for example, after the user cancels payment). */
export function clearPendingPlan(): Usage {
  const usage = loadUsage();
  usage.pendingPlan = null;
  storeUsage(usage);
  return usage;
}

/**
 * Restore the 5 free checks — freeUsed back to 0, plan stays free.
 * A testing aid while the sign-in wall is paused: anyone can tap it
 * on this device, so it can be gated or removed before launch. It
 * only restores the checks on the device/browser it is tapped on —
 * the counter lives in this browser's localStorage. Paid checks are
 * never touched, and it works even when the counter is at 0 — that
 * is the whole point, so a check can run again.
 */
export function restoreFreeChecks(): Usage {
  const usage = loadUsage();
  usage.freeUsed = 0;
  storeUsage(usage);
  return usage;
}

/** Read and clear the "just subscribed" flag (the dashboard shows it once). */
export function takeJustSubscribed(): Plan | null {
  const usage = loadUsage();
  const flag = usage.justSubscribed;
  if (flag) {
    usage.justSubscribed = null;
    storeUsage(usage);
  }
  return flag;
}

/** Mirror server usage into this browser (server is source of truth). */
export function mirrorUsage(usage: Usage): Usage {
  const cleanUsage = clean(usage);
  storeUsage(cleanUsage);
  return cleanUsage;
}
