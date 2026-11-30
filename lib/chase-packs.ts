// "Chase this pack" — the packs on this device that have been stuck
// at the border for 3 days or more, with the WhatsApp message that
// chases them. Reads only the user's own saved checks. No new storage,
// no backend. Stuck days and cost come from the stuck clock ($125 a
// day, from the published $375 / 3 days anchor). The first fix is the
// pack's own first fix finding, in its own words — when a pack has no
// saved fix finding, that sentence is left out, never invented.

import type { SavedCheck } from "./saved-checks";
import { stuckCostUsd, stuckDaysSince } from "./stuck-clock";

/** A pack counts as stuck enough to chase after 3 days. */
export const CHASE_STUCK_DAYS = 3;

export interface ChasePack {
  check: SavedCheck;
  days: number;
  cost: number;
  /** The pack's own first fix finding, in plain words. "" when none. */
  firstFix: string;
  /** The WhatsApp message that chases this pack. */
  message: string;
}

function firstFixExplanation(check: SavedCheck): string {
  const found = (check.findings ?? []).find((f) => f.result === "fix");
  return found ? found.explanation : "";
}

export function buildChaseMessage(
  check: SavedCheck,
  days: number,
  cost: number,
  brokerName: string,
): string {
  const greeting = brokerName ? `Hi ${brokerName},` : "Hi,";
  const goods = (check.goods ?? "").trim();
  const pack = goods
    ? `my pack of ${goods} (${check.corridor})`
    : `my pack (${check.corridor})`;
  const firstFix = firstFixExplanation(check);
  const fixLine = firstFix ? ` First fix: ${firstFix}` : "";
  return (
    `${greeting} ${pack} has been stuck ${days} days — about $${cost.toLocaleString("en-US")} in demurrage.` +
    `${fixLine} Can you help move it?`
  );
}

/** Packs stuck 3 days or more, newest first. Empty when none. */
export function chasePacks(
  checks: SavedCheck[],
  brokerName: string,
): ChasePack[] {
  return checks
    .map((check) => {
      const days = stuckDaysSince(check.stuckSince);
      if (days === null || days < CHASE_STUCK_DAYS) return null;
      const cost = stuckCostUsd(days);
      return {
        check,
        days,
        cost,
        firstFix: firstFixExplanation(check),
        message: buildChaseMessage(check, days, cost, brokerName),
      };
    })
    .filter((p): p is ChasePack => p !== null)
    .sort((a, b) => (b.check.date > a.check.date ? 1 : -1));
}
