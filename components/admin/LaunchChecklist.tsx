// Launch checklist — what is left before launch day, Tue 15 Dec
// 2026. Two items are checked by the site itself (the Flutterwave
// link and the buy-buttons switch) and cannot be ticked by hand.
// The rest are ticked by Jibo. Nothing here is ever shown as done
// unless it is really done.

"use client";

import { useEffect, useState } from "react";
import { BUYING_ENABLED, flutterwaveConfigured } from "@/lib/payments";
import {
  LAUNCH_ITEMS,
  loadLaunchTicks,
  saveLaunchTicks,
} from "@/lib/launch-checklist";

export default function LaunchChecklist() {
  const [ticks, setTicks] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTicks(loadLaunchTicks());
    setLoaded(true);
  }, []);

  function toggle(id: string) {
    const next = ticks.includes(id)
      ? ticks.filter((t) => t !== id)
      : [...ticks, id];
    setTicks(next);
    saveLaunchTicks(next);
  }

  // Auto items — the site checks these itself.
  const autoDone: Record<string, boolean> = {
    flutterwave: flutterwaveConfigured(),
    "buying-on": BUYING_ENABLED,
  };

  const doneCount = LAUNCH_ITEMS.filter(
    (item) =>
      item.kind === "auto" ? autoDone[item.id] : ticks.includes(item.id),
  ).length;
  const total = LAUNCH_ITEMS.length;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
      <p className="text-sm font-semibold text-slate-500">
        {doneCount} of {total} done
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Tick a step when you have really done it. Two steps are checked
        by the site itself — those cannot be ticked by hand.
      </p>
      <ul className="mt-5 space-y-3">
        {LAUNCH_ITEMS.map((item) => {
          const done =
            item.kind === "auto"
              ? autoDone[item.id]
              : ticks.includes(item.id);
          return (
            <li
              key={item.id}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
                done
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-slate-200 bg-white"
              }`}
            >
              {item.kind === "manual" ? (
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  disabled={!loaded}
                  aria-pressed={done}
                  aria-label={item.label}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-sm font-bold transition ${
                    done
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white text-transparent hover:border-gold-500"
                  }`}
                >
                  ✓
                </button>
              ) : (
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-sm font-bold ${
                    done
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white text-slate-400"
                  }`}
                  aria-hidden
                >
                  {done ? "✓" : "–"}
                </span>
              )}
              <span>
                <span
                  className={`block font-semibold ${
                    done ? "text-emerald-900" : "text-navy-900"
                  }`}
                >
                  {item.label}
                </span>
                <span className="block text-sm text-slate-600">
                  {item.kind === "auto" && !done
                    ? `Not done yet — ${item.hint}`
                    : item.kind === "auto"
                      ? "Done — checked by the site."
                      : item.hint}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-slate-500">
        Your ticks are saved on this device only.
      </p>
    </div>
  );
}
