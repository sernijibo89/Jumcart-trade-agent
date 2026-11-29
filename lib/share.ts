// Send one saved check to a broker on WhatsApp.
// The link opens WhatsApp with a plain-words summary already typed —
// the user picks the broker. WhatsApp links cannot attach files, so
// the text never claims the PDF is attached: it tells the user to
// download the PDF from the results page and attach it in the chat.

import { reportRef } from "./check-report-pdf";
import type { SavedCheck } from "./saved-checks";

const SITE_URL = "https://jumcart-tade-agent.vercel.app/";

export function whatsappReportText(check: SavedCheck): string {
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
    // Old checks saved before findings were kept — say so plainly.
    lines.push(
      "Full findings were not saved for this check — run it again to get the complete report.",
    );
  }

  lines.push("");
  lines.push(
    "Full PDF report: download it on the results page and attach it in this chat.",
  );
  lines.push(SITE_URL);
  return lines.join("\n");
}

export function whatsappReportUrl(check: SavedCheck): string {
  return `https://wa.me/?text=${encodeURIComponent(whatsappReportText(check))}`;
}

// Share one saved check with a link — no account, no database.
// The whole report rides in the link itself (?d=), as URL-safe base64
// of the check JSON. The broker opens it on any phone. Base64 here is
// built on btoa/atob with a TextEncoder/TextDecoder round-trip, so
// non-English text (→, —, accents) survives the trip.

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function encodeBase64Url(text: string): string {
  return utf8ToBase64(text)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function decodeBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return base64ToUtf8(padded);
}

/** Full link to the shared report, e.g. https://…/share?d=eyJpZCI6… */
export function shareCheckUrl(check: SavedCheck): string {
  return `${SITE_URL}share?d=${encodeBase64Url(JSON.stringify(check))}`;
}

/**
 * Reverse shareCheckUrl: returns the saved check, or null when the
 * link is empty, broken, or not a check at all. Never throws.
 */
export function decodeSharedCheck(encoded: string): SavedCheck | null {
  try {
    if (!encoded) return null;
    const parsed: unknown = JSON.parse(decodeBase64Url(encoded));
    if (!parsed || typeof parsed !== "object") return null;
    const v = parsed as Record<string, unknown>;
    const isString = (key: string): boolean => typeof v[key] === "string";
    const isNumber = (key: string): boolean => typeof v[key] === "number";
    if (
      !isString("id") ||
      !isString("date") ||
      !isString("corridor") ||
      !isString("goods") ||
      !isString("hsCode") ||
      !isString("verdict") ||
      !isNumber("passCount") ||
      !isNumber("flagCount") ||
      !isNumber("fixCount")
    ) {
      return null;
    }
    if (v.findings !== undefined && !Array.isArray(v.findings)) {
      return null;
    }
    return parsed as SavedCheck;
  } catch {
    return null;
  }
}
