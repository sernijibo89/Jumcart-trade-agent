// "Where it's loved" — counts from the checks on THIS device.
// There is no shared database yet (Supabase is not connected), so
// the site has no usage counts from other exporters. Everything here
// reads the same localStorage history as the dashboard
// (jumcart-trade-checks). When Supabase is connected, this file is
// the single place to plug shared counts in — replace loadLovedStats
// with a server call, and keep the same return shape.

import { loadSavedChecks } from "./saved-checks";

export interface LovedStats {
  totalChecks: number;
  mostCheckedCorridor: string | null;
  mostCheckedCount: number;
  /** Checks by the visitor on this device, keyed by corridor label. */
  checksByCorridor: Record<string, number>;
}

export function loadLovedStats(): LovedStats {
  const checks = loadSavedChecks();
  const empty: LovedStats = {
    totalChecks: 0,
    mostCheckedCorridor: null,
    mostCheckedCount: 0,
    checksByCorridor: {},
  };
  if (checks.length === 0) return empty;

  const counts = new Map<string, number>();
  for (const check of checks) {
    counts.set(check.corridor, (counts.get(check.corridor) ?? 0) + 1);
  }
  let best: string | null = null;
  let bestCount = 0;
  counts.forEach((count, label) => {
    if (count > bestCount) {
      best = label;
      bestCount = count;
    }
  });
  return {
    totalChecks: checks.length,
    mostCheckedCorridor: best,
    mostCheckedCount: bestCount,
    checksByCorridor: Object.fromEntries(counts),
  };
}
