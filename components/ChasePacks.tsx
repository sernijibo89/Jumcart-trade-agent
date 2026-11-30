// "Chase this pack" — one card per pack stuck 3 days or more, under
// the morning brief on the user dashboard. Each card shows the pack,
// the days stuck, the money burning, and the WhatsApp message that
// chases it, with a copy button. Reads only this device's saved
// checks. Shows nothing at all when no pack is stuck 3+ days.
"use client";

import { useEffect, useState } from "react";
import { chasePacks, type ChasePack } from "@/lib/chase-packs";
import { loadMyBroker } from "@/lib/my-broker";
import type { SavedCheck } from "@/lib/saved-checks";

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

export default function ChasePacks({
  checks,
}: {
  checks: SavedCheck[] | null;
}) {
  const [brokerName, setBrokerName] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // The saved broker's name, so the message can address them by name.
  // Loaded on this device only — nothing is looked up.
  useEffect(() => {
    setBrokerName(loadMyBroker()?.name?.trim() ?? "");
  }, []);

  if (checks === null) return null;

  const packs = chasePacks(checks, brokerName);
  if (packs.length === 0) return null;

  async function handleCopy(pack: ChasePack) {
    const ok = await copyText(pack.message);
    if (!ok) return;
    setCopiedId(pack.check.id);
    window.setTimeout(() => setCopiedId(null), 3000);
  }

  return (
    <section className="mt-6 space-y-4" aria-label="Chase this pack">
      {packs.map((pack) => {
        const goods = (pack.check.goods ?? "").trim();
        return (
          <div
            key={pack.check.id}
            className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-card sm:p-7"
          >
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-700">
              Chase this pack
            </p>
            <p className="mt-3 text-lg font-bold leading-snug text-navy-900">
              {goods || "Your pack"} — {pack.check.corridor}
            </p>
            <p className="mt-1 text-lg leading-snug text-red-700">
              Stuck {pack.days} days — about $
              {pack.cost.toLocaleString("en-US")} burning.
            </p>
            {pack.firstFix && (
              <p className="mt-2 leading-relaxed text-slate-700">
                First fix: {pack.firstFix}
              </p>
            )}
            <p className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
              {pack.message}
            </p>
            <button
              type="button"
              onClick={() => handleCopy(pack)}
              className="mt-4 rounded-full bg-navy-900 px-6 py-3 font-semibold text-white transition hover:bg-navy-800"
            >
              Copy message
            </button>
            {copiedId === pack.check.id && (
              <p className="mt-3 text-sm font-semibold text-emerald-700">
                Copied — paste it in WhatsApp.
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}
