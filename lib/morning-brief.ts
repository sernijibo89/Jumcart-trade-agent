// "Your morning brief" — one plain-words summary of the broker's own
// saved checks, for the user dashboard Overview tab. Reads the same
// saved checks the dashboard already reads — no new storage, no new
// API route, no backend, no cron. "Passed" means one thing everywhere
// on the site: fixCount === 0. Stuck days and cost come from the stuck
// clock ($125 a day, from the published $375 / 3 days anchor).

import type { SavedCheck } from "./saved-checks";
import { stuckCostUsd, stuckDaysSince } from "./stuck-clock";
import { checksLeft, isUnlimited, type Usage } from "./usage";

export interface MorningBrief {
  /** "Monday 30 November 2026", in plain words. */
  dateLine: string;
  hasChecks: boolean;
  stuck: { count: number; days: number; cost: number } | null;
  needFix: { count: number; firstStep: string; firstStepCheck: string } | null;
  passed: { count: number } | null;
  /** "unlimited" for broker plans, null while the plan is still loading. */
  checksLeft: number | "unlimited" | null;
  /** Short plain text for WhatsApp — only the lines that exist. */
  copyText: string;
}

function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}

export function buildMorningBrief(
  checks: SavedCheck[],
  usage: Usage | null,
): MorningBrief {
  const dateLine = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Packs stuck — only checks with a stuck date the broker typed.
  const stuckChecks = checks.filter(
    (c) => stuckDaysSince(c.stuckSince) !== null,
  );
  const stuckDays = stuckChecks.reduce(
    (n, c) => n + (stuckDaysSince(c.stuckSince) ?? 0),
    0,
  );
  const stuck =
    stuckChecks.length > 0
      ? {
          count: stuckChecks.length,
          days: stuckDays,
          cost: stuckCostUsd(stuckDays),
        }
      : null;

  // Packs that need a fix — the first step is the first fix finding's
  // own words, from the newest pack that needs a fix. Older checks
  // saved before findings exist have no findings — they still count,
  // but they cannot give a step.
  const fixChecks = checks.filter((c) => c.fixCount > 0);
  let firstFix: { check: string; explanation: string } | null = null;
  for (const c of fixChecks) {
    const found = (c.findings ?? []).find((f) => f.result === "fix");
    if (found) {
      firstFix = { check: found.check, explanation: found.explanation };
      break;
    }
  }
  const needFix =
    fixChecks.length > 0
      ? {
          count: fixChecks.length,
          firstStep: firstFix ? firstFix.explanation : "",
          firstStepCheck: firstFix ? firstFix.check : "",
        }
      : null;

  // Packs that passed — nothing needs a fix.
  const passedCount = checks.filter((c) => c.fixCount === 0).length;
  const passed = passedCount > 0 ? { count: passedCount } : null;

  const left =
    usage === null
      ? null
      : isUnlimited(usage)
        ? "unlimited"
        : checksLeft(usage);

  const lines: string[] = [`My Jumcart brief — ${dateLine}`];
  if (stuck) {
    lines.push(
      `${stuck.count} ${plural(stuck.count, "pack", "packs")} stuck — ${stuck.days} ${plural(stuck.days, "day", "days")}, about $${stuck.cost.toLocaleString("en-US")} burning.`,
    );
  }
  if (needFix) {
    lines.push(
      `${needFix.count} ${plural(needFix.count, "pack", "packs")} need${needFix.count === 1 ? "s" : ""} a fix.` +
        (needFix.firstStep
          ? ` First step: ${needFix.firstStep}`
          : ""),
    );
  }
  if (passed) {
    lines.push(
      `${passed.count} ${plural(passed.count, "pack", "packs")} passed — the certificate is ready to share.`,
    );
  }
  if (left === "unlimited") {
    lines.push("Unlimited checks.");
  } else if (left !== null) {
    lines.push(`${left} ${plural(left, "check", "checks")} left.`);
  }
  if (checks.length === 0) {
    lines.push("No checks yet — run your first check.");
  }

  return {
    dateLine,
    hasChecks: checks.length > 0,
    stuck,
    needFix,
    passed,
    checksLeft: left,
    copyText: lines.join("\n"),
  };
}
