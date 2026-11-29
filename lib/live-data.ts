// Live data — one place where the site reads checks for its counts:
// Border Truth, trust scores, and the proof counts.
//
// How it works: FIRST try the shared checks table through
// /api/live-checks (a small server route that reads the table with
// the server key). When that route says the shared table is there
// AND it has rows, its rows ARE the counts — every check lands in
// the table. When the route is not there, or it fails, fall back
// silently to the checks saved on this device. One more case: when
// the shared table is there but EMPTY — the save path is still
// unverified, so no check has ever landed there — fall back to this
// device's checks too. An empty table must never zero the counts:
// the Today card, the Proof wall and Border Truth would all read 0
// while the same page lists real checks. The day the table has
// rows, the counts switch to it with no code change and no new
// copy. Nothing on the page ever says which source was used — the
// numbers are real either way.
//
// Trust scores are different: a score belongs to one broker, and the
// shared table does not carry a broker name yet. So a trust score is
// always computed from the user's own checks (loadLocalLiveChecks),
// and the same trustScore() function takes a filtered list the day
// the table carries a broker name.

import { loadBrokerProfile } from "./broker-profile";
import { loadSavedChecks, type SavedCheck } from "./saved-checks";

export interface LiveFinding {
  check: string;
  result: "pass" | "flag" | "fix";
}

export interface LiveCheck {
  id: string;
  date: string; // ISO date string
  corridorId: string; // e.g. "ng-gh"
  corridor: string; // label, e.g. "Nigeria -> Ghana" is "Nigeria → Ghana"
  hsCode: string;
  verdict: string;
  passCount: number;
  flagCount: number;
  fixCount: number;
  findings: LiveFinding[];
  // The broker this check belongs to, when known. The shared table
  // does not carry one yet, so live rows have null; local rows use
  // the broker profile saved on this device.
  brokerLabel: string | null;
}

/** Map one saved check (this device) to the shared live shape. */
export function toLiveCheck(check: SavedCheck): LiveCheck {
  const profile = loadBrokerProfile();
  return {
    id: check.id,
    date: check.date,
    corridorId: "",
    corridor: check.corridor,
    hsCode: check.hsCode,
    verdict: check.verdict,
    passCount: check.passCount,
    flagCount: check.flagCount,
    fixCount: check.fixCount,
    findings: (check.findings ?? []).map((f) => ({
      check: f.check,
      result: f.result,
    })),
    brokerLabel:
      profile && (profile.name || profile.company)
        ? profile.name || profile.company
        : null,
  };
}

/** The user's own checks, in the shared live shape. */
export function loadLocalLiveChecks(): LiveCheck[] {
  return loadSavedChecks().map(toLiveCheck);
}

function isLiveCheck(value: unknown): value is LiveCheck {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.date === "string" &&
    typeof v.corridor === "string" &&
    typeof v.hsCode === "string" &&
    typeof v.verdict === "string" &&
    typeof v.passCount === "number" &&
    typeof v.flagCount === "number" &&
    typeof v.fixCount === "number" &&
    Array.isArray(v.findings) &&
    (v.findings as unknown[]).every((f) => {
      if (!f || typeof f !== "object") return false;
      const x = f as Record<string, unknown>;
      return (
        typeof x.check === "string" &&
        (x.result === "pass" || x.result === "flag" || x.result === "fix")
      );
    })
  );
}

/**
 * Read checks for the counts. Returns where they came from and the
 * rows. Never throws, never shows an error — a failed read simply
 * falls back to this device's checks.
 */
export async function loadLiveChecks(): Promise<{
  source: "live" | "local";
  checks: LiveCheck[];
}> {
  try {
    const res = await fetch("/api/live-checks", {
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (res.ok) {
      const data: unknown = await res.json();
      if (
        data &&
        typeof data === "object" &&
        (data as Record<string, unknown>).configured === true &&
        Array.isArray((data as Record<string, unknown>).checks)
      ) {
        const rows = (
          (data as Record<string, unknown>).checks as unknown[]
        ).filter(isLiveCheck);
        // An empty shared table is not "no checks" — it means the
        // save path is still unverified and no check has ever landed
        // in the table. Fall back to this device's checks, so the
        // counts never read 0 while real checks exist. The day the
        // table has rows, the shared rows win, with no code change.
        if (rows.length === 0) {
          return { source: "local", checks: loadLocalLiveChecks() };
        }
        return { source: "live", checks: rows };
      }
    }
  } catch {
    // No shared table yet, or the request failed — fall through.
  }
  return { source: "local", checks: loadLocalLiveChecks() };
}

/**
 * Why packs fail — the top reasons, counted from real checks.
 * Only "fix" findings count: those are the ones that stop a pack.
 * Pass an optional corridor label to narrow it to one route.
 */
export function topFailReasons(
  checks: LiveCheck[],
  corridorLabel?: string,
  topN = 3,
): { check: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const c of checks) {
    if (corridorLabel && c.corridor !== corridorLabel) continue;
    for (const f of c.findings) {
      if (f.result !== "fix") continue;
      counts.set(f.check, (counts.get(f.check) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([check, count]) => ({ check, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);
}

/**
 * Trust score — packs with nothing to fix, out of all packs checked.
 * "Passed" means one thing everywhere on the site: fixCount === 0.
 * Items that need a look do not count against a pack — they are for
 * the broker to review, not blockers. Pass the checks that belong to
 * one broker. Empty (percent null) until that broker has checks.
 */
export function trustScore(checks: LiveCheck[]): {
  total: number;
  passed: number;
  percent: number | null;
} {
  const total = checks.length;
  const passed = checks.filter((c) => c.fixCount === 0).length;
  return {
    total,
    passed,
    percent: total > 0 ? Math.round((passed / total) * 100) : null,
  };
}
