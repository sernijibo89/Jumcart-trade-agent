// Report sharing helpers (client-safe).
// Legacy ?d= URL encoding has been permanently removed. Secure links are
// created on the server via POST /api/share and resolved at /share/<token>.

import { reportRef } from "./check-report-pdf";
import type { SavedCheck } from "./saved-checks";

const SITE_URL = "https://www.jumcart.com/";

export type ShareExpiryDays = 7 | 14 | 30;

export const PENDING_SHARE_KEY = "jumcart-pending-share";

export interface PendingShareState {
  check: SavedCheck;
  checkId?: string | null;
  expiresInDays?: ShareExpiryDays;
  intent: "copy-link" | "certificate";
  createdAt: string;
}

export interface CreateShareResult {
  ok: boolean;
  requiresAuth?: boolean;
  id?: string;
  shareUrl?: string;
  expiresAt?: string;
  error?: string;
}

/** Create an opaque expiring share link via POST /api/share. */
export async function requestShareLink(
  report: SavedCheck,
  options?: { checkId?: string | null; expiresInDays?: ShareExpiryDays },
): Promise<CreateShareResult> {
  try {
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        report,
        checkId: options?.checkId ?? null,
        expiresInDays: options?.expiresInDays ?? 14,
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      id?: string;
      shareUrl?: string;
      expiresAt?: string;
      error?: string;
    };
    if (res.status === 401) {
      return {
        ok: false,
        requiresAuth: true,
        error: data.error ?? "Sign in with your email to share this report.",
      };
    }
    if (!res.ok || !data.ok || !data.shareUrl) {
      return {
        ok: false,
        error: data.error ?? "Could not create a share link. Please try again.",
      };
    }
    return {
      ok: true,
      id: data.id,
      shareUrl: data.shareUrl,
      expiresAt: data.expiresAt,
    };
  } catch {
    return {
      ok: false,
      error: "Could not reach the server. Please check your connection.",
    };
  }
}

export function savePendingShare(pending: PendingShareState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_SHARE_KEY, JSON.stringify(pending));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPendingShare(): PendingShareState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_SHARE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingShareState;
    if (!parsed || typeof parsed !== "object" || !parsed.check) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingShare(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_SHARE_KEY);
  } catch {
    // Ignore
  }
}

export function whatsappReportText(check: SavedCheck, shareUrl?: string): string {
  const lines: string[] = [
    `Jumcart Trade check — ${check.goods || "shipment"} (${check.corridor})`,
    `Report ${reportRef(check.date)}`,
    `Verdict: ${check.verdict}`,
    `${check.passCount} pass · ${check.flagCount} need a look · ${check.fixCount} need a fix`,
    "",
  ];

  if (check.findings && check.findings.length > 0) {
    const fixes = check.findings.filter((f) => f.result === "fix");
    const flags = check.findings.filter((f) => f.result === "flag");
    if (fixes.length > 0) {
      lines.push("What to fix:");
      fixes.forEach((f) => lines.push(`- ${f.check}: ${f.explanation}`));
      lines.push("");
    } else {
      lines.push("Nothing to fix — ready to file.");
      lines.push("");
    }
    if (flags.length > 0) {
      lines.push("Needs a look:");
      flags.forEach((f) => lines.push(`- ${f.check}: ${f.explanation}`));
      lines.push("");
    }
    lines.push(`Passed: ${check.passCount} check${check.passCount === 1 ? "" : "s"}.`);
  } else {
    lines.push(
      "Full findings were not saved for this check — run it again to get the complete report.",
    );
  }

  lines.push("");
  if (shareUrl) {
    lines.push(`Private report link: ${shareUrl}`);
  } else {
    lines.push(
      "Full PDF report: download it on the results page and attach it in this chat.",
    );
    lines.push(SITE_URL);
  }
  return lines.join("\n");
}

export function whatsappReportUrl(check: SavedCheck, shareUrl?: string): string {
  return `https://wa.me/?text=${encodeURIComponent(whatsappReportText(check, shareUrl))}`;
}
