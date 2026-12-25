// Launch checklist — the steps left before launch day
// (Tue 15 Dec 2026). Ticks are saved on this device only
// (localStorage). Nothing shows as done unless Jibo ticks it, or
// the site itself can check it: the Flutterwave link is checked
// from the live setup, and the buy-buttons switch is read from
// lib/payments.ts (BUYING_ENABLED). "Auto" items are never ticked
// by hand — the site says whether they are done or not.

export const LAUNCH_CHECKLIST_KEY = "jumcart-trade-launch-checklist";

export type LaunchChecklistItem = {
  id: string;
  label: string;
  // "auto" — checked by the site itself. "manual" — ticked by Jibo.
  kind: "auto" | "manual";
  hint: string;
};

export const LAUNCH_ITEMS: LaunchChecklistItem[] = [
  {
    id: "flutterwave",
    label: "Four Flutterwave links wired",
    kind: "auto",
    hint: "Checked by the site — done when all four fixed links are in place.",
  },
  {
    id: "voucher-secret",
    label: "VOUCHER_SECRET set in Vercel",
    kind: "manual",
    hint: "Tick it when the secret is set and the site is redeployed.",
  },
  {
    id: "payment-test",
    label: "One real $10 payment tested end to end",
    kind: "manual",
    hint: "Pay, get the code, redeem it, run a check.",
  },
  {
    id: "supabase",
    label: "Supabase saving verified",
    kind: "manual",
    hint: "Run one check, then look in Table Editor → checks for the new row.",
  },
  {
    id: "domain",
    label: "www.jumcart.com points at Trade",
    kind: "manual",
    hint: "Tick it when the domain shows Trade, not the gateway.",
  },
  {
    id: "wall",
    label: "Sign-in wall back on",
    kind: "manual",
    hint: "Admin and dashboard ask for a password again.",
  },
  {
    id: "restore-gated",
    label: "Restore-free-checks button gated or removed",
    kind: "manual",
    hint: "So nobody can tap free checks forever.",
  },
  {
    id: "buying-on",
    label: "Buy buttons switched back on",
    kind: "auto",
    hint: "Checked by the site — done when BUYING_ENABLED is true.",
  },
];

export function loadLaunchTicks(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LAUNCH_CHECKLIST_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const known = new Set(LAUNCH_ITEMS.map((i) => i.id));
    return parsed.filter(
      (v): v is string => typeof v === "string" && known.has(v),
    );
  } catch {
    return [];
  }
}

export function saveLaunchTicks(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAUNCH_CHECKLIST_KEY, JSON.stringify(ids));
  } catch {
    // A tick that will not save must never break the page.
  }
}
