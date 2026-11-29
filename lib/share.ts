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
