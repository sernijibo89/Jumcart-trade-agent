// Plan and check usage, saved in this browser only.
// When accounts arrive, this moves to the server.
// The free demo gives 5 checks. $5 buys a pack of 5 more checks.
// The broker plan has unlimited checks.
// A plan picked before payment is saved as pending until it is paid for.

export type Plan = "free" | "pack" | "broker";

export interface Usage {
  freeUsed: number; // 0–5 demo checks used
  paidChecks: number; // checks left from $5 packs
  paidBought: number; // checks bought in $5 packs, all time
  plan: Plan;
  // A plan picked before payment. Checks are NOT credited until it is paid.
  pendingPlan: Plan | null;
  // Set when the user just picked a plan, so the dashboard can say so once.
  // The dashboard clears it after showing it.
  justSubscribed: Plan | null;
}

export const FREE_CHECKS = 5;
export const PACK_CHECKS = 5;
export const PACK_PRICE = 5;
export const BROKER_PRICE = 25;

export const USAGE_KEY = "jumcart-trade-usage";

const DEFAULT_USAGE: Usage = {
  freeUsed: 0,
  paidChecks: 0,
  paidBought: 0,
  plan: "free",
  pendingPlan: null,
  justSubscribed: null,
};

function isUsage(value: unknown): value is Usage {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.freeUsed === "number" &&
    typeof v.paidChecks === "number" &&
    typeof v.paidBought === "number" &&
    (v.plan === "free" || v.plan === "pack" || v.plan === "broker") &&
    (v.pendingPlan === null ||
      v.pendingPlan === undefined ||
      v.pendingPlan === "free" ||
      v.pendingPlan === "pack" ||
      v.pendingPlan === "broker") &&
    (v.justSubscribed === null ||
      v.justSubscribed === "free" ||
      v.justSubscribed === "pack" ||
      v.justSubscribed === "broker")
  );
}

function clamp(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

function clean(raw: Usage): Usage {
  return {
    freeUsed: Math.min(FREE_CHECKS, clamp(raw.freeUsed)),
    paidChecks: clamp(raw.paidChecks),
    paidBought: clamp(raw.paidBought),
    plan: raw.plan,
    pendingPlan:
      raw.pendingPlan === "pack" || raw.pendingPlan === "broker"
        ? raw.pendingPlan
        : null,
    justSubscribed: raw.justSubscribed,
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

export function checksLeft(usage: Usage): number {
  if (usage.plan === "broker") return Number.POSITIVE_INFINITY;
  return freeLeft(usage) + usage.paidChecks;
}

export function canCheck(usage: Usage): boolean {
  return usage.plan === "broker" || checksLeft(usage) > 0;
}

export function checksUsed(usage: Usage): number {
  return usage.freeUsed + (usage.paidBought - usage.paidChecks);
}

export function planLabel(plan: Plan): string {
  if (plan === "broker") return "Broker plan";
  if (plan === "pack") return "5-check pack";
  return "Free demo";
}

/** Use one check: free checks first, then paid pack checks. */
export function useOneCheck(): Usage {
  const usage = loadUsage();
  if (usage.plan === "broker") return usage;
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

/** Checkout: $5 for 5 more checks. Called after payment succeeds. */
export function subscribePack(): Usage {
  const usage = loadUsage();
  usage.plan = "pack";
  usage.paidChecks += PACK_CHECKS;
  usage.paidBought += PACK_CHECKS;
  usage.pendingPlan = null;
  usage.justSubscribed = "pack";
  storeUsage(usage);
  return usage;
}

/** Checkout: broker plan, unlimited checks. Called after payment succeeds. */
export function subscribeBroker(): Usage {
  const usage = loadUsage();
  usage.plan = "broker";
  usage.pendingPlan = null;
  usage.justSubscribed = "broker";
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
