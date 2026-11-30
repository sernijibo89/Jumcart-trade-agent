// "Your morning brief" — the top card on the user dashboard Overview
// tab. Reads the broker's own saved checks and says, in plain words:
// packs stuck, packs that need a fix, packs that passed, checks left.
// "Copy my brief" copies the same words as short plain text for
// WhatsApp. No new storage, no backend — the checks already live on
// this device.
"use client";

import { useState } from "react";
import Link from "next/link";
import { buildMorningBrief } from "@/lib/morning-brief";
import type { SavedCheck } from "@/lib/saved-checks";
import type { Usage } from "@/lib/usage";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a blocked clipboard — fall back to a
    // selected textarea and the old copy command.
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
}

export default function MorningBrief({
  checks,
  usage,
}: {
  checks: SavedCheck[] | null;
  usage: Usage | null;
}) {
  const [copied, setCopied] = useState(false);

  if (checks === null) {
    return (
      <section className="mt-10 rounded-2xl bg-navy-900 p-7 shadow-card sm:p-8">
        <p className="text-sm text-slate-300">Loading your brief…</p>
      </section>
    );
  }

  const brief = buildMorningBrief(checks, usage);

  async function handleCopy() {
    const ok = await copyText(brief.copyText);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 3000);
  }

  return (
    <section className="mt-10 rounded-2xl bg-navy-900 p-7 shadow-card sm:p-8">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
        Your morning brief
      </p>
      <p className="mt-1 text-sm text-slate-300">{brief.dateLine}</p>

      {!brief.hasChecks ? (
        <>
          <p className="mt-5 text-lg font-bold leading-snug text-white">
            No checks yet — run your first check.
          </p>
          <Link
            href="/check"
            className="mt-5 inline-block rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 transition hover:bg-gold-400"
          >
            Run a check →
          </Link>
        </>
      ) : (
        <>
          <div className="mt-5 space-y-3">
            {brief.stuck && (
              <p className="text-lg font-bold leading-snug text-red-300">
                {brief.stuck.count} pack{brief.stuck.count === 1 ? "" : "s"}{" "}
                stuck — {brief.stuck.days} day
                {brief.stuck.days === 1 ? "" : "s"}, about $
                {brief.stuck.cost.toLocaleString("en-US")} burning.
              </p>
            )}
            {brief.needFix && (
              <p className="text-lg leading-snug text-white">
                <span className="font-bold">
                  {brief.needFix.count} pack
                  {brief.needFix.count === 1 ? "" : "s"} need
                  {brief.needFix.count === 1 ? "s" : ""} a fix.
                </span>
                {brief.needFix.firstStep && (
                  <>
                    {" "}
                    First step: {brief.needFix.firstStep}
                  </>
                )}
              </p>
            )}
            {brief.passed && (
              <p className="text-lg leading-snug text-emerald-300">
                <span className="font-bold">
                  {brief.passed.count} pack
                  {brief.passed.count === 1 ? "" : "s"} passed
                </span>{" "}
                — the certificate is ready to share.
              </p>
            )}
            {brief.checksLeft !== null && (
              <p className="text-base text-slate-300">
                {brief.checksLeft === "unlimited"
                  ? "Unlimited checks."
                  : `${brief.checksLeft} check${brief.checksLeft === 1 ? "" : "s"} left.`}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="mt-6 rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 transition hover:bg-gold-400"
          >
            Copy my brief
          </button>
          {copied && (
            <p className="mt-3 text-sm font-semibold text-emerald-300">
              Copied — paste it in WhatsApp.
            </p>
          )}
        </>
      )}
    </section>
  );
}
