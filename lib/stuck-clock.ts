// The stuck clock — how long a pack has sat at the border, and what
// it is burning. The site says a shipment stuck 3 days at Apapa burns
// about $375 in demurrage, so one stuck day burns about $125. Only
// dates the user typed are ever used — a pack with no stuck date
// shows no clock at all.

export const STUCK_COST_PER_DAY_USD = 125;

/** Full days between a YYYY-MM-DD (or ISO) date and now. Null when
 * the date is missing, invalid, or in the future. */
export function stuckDaysSince(isoDate: string | undefined): number | null {
  if (!isoDate) return null;
  const d = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(d.getTime())) return null;
  const days = Math.floor((Date.now() - d.getTime()) / (24 * 60 * 60 * 1000));
  return days < 0 ? null : days;
}

/** Demurrage burned for a number of stuck days, in whole dollars. */
export function stuckCostUsd(days: number): number {
  return Math.max(0, Math.floor(days)) * STUCK_COST_PER_DAY_USD;
}

/** "Stuck 4 days — about $500 burning", in plain words. */
export function stuckText(days: number): string {
  if (days <= 0) return "Stuck today — the clock is running.";
  const cost = stuckCostUsd(days);
  return `Stuck ${days} day${days === 1 ? "" : "s"} — about $${cost.toLocaleString(
    "en-US",
  )} burning.`;
}
