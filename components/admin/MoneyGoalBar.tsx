// Money goal bar — how far this month's money is toward a goal
// Jibo sets himself. The total is real recorded payments only.
// The goal is saved on this device only (localStorage). The
// default, $1,000, is plainly a starting goal — never a business
// fact — and Jibo can change it any time.

"use client";

import { useEffect, useState } from "react";

export const MONEY_GOAL_KEY = "jumcart-trade-money-goal";
export const DEFAULT_MONEY_GOAL = 1000;

export default function MoneyGoalBar({ moneyTotal }: { moneyTotal: number }) {
  const [goal, setGoal] = useState<number>(DEFAULT_MONEY_GOAL);
  const [hasSavedGoal, setHasSavedGoal] = useState(false);
  const [draft, setDraft] = useState(String(DEFAULT_MONEY_GOAL));
  const [savedNote, setSavedNote] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MONEY_GOAL_KEY);
      if (raw) {
        const parsed = Math.floor(Number(raw));
        if (Number.isFinite(parsed) && parsed > 0) {
          setGoal(parsed);
          setDraft(String(parsed));
          setHasSavedGoal(true);
        }
      }
    } catch {
      // A goal that will not load must never break the page.
    }
  }, []);

  const percent =
    goal > 0 ? Math.min(100, Math.round((moneyTotal / goal) * 100)) : 0;

  function saveGoal() {
    const next = Math.floor(Number(draft));
    if (!Number.isFinite(next) || next <= 0) return;
    setGoal(next);
    setHasSavedGoal(true);
    try {
      window.localStorage.setItem(MONEY_GOAL_KEY, String(next));
    } catch {
      // A goal that will not save must never break the page.
    }
    setSavedNote(true);
    window.setTimeout(() => setSavedNote(false), 3000);
  }

  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="font-display text-xl font-bold text-navy-900">
          Money goal
        </h3>
        <p className="text-lg font-bold text-navy-900">
          ${moneyTotal.toLocaleString("en-US")} of $
          {goal.toLocaleString("en-US")}
        </p>
      </div>
      <div
        className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Money toward the goal"
      >
        <div
          className="h-full rounded-full bg-gold-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-slate-600">
        {percent}% of the goal — from real payments only.
      </p>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="money-goal"
            className="block text-sm font-semibold text-navy-900"
          >
            Monthly goal (USD)
          </label>
          <input
            id="money-goal"
            type="number"
            min={1}
            step={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="mt-1 w-40 rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
          />
        </div>
        <button
          type="button"
          onClick={saveGoal}
          className="rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-800"
        >
          Save goal
        </button>
        {savedNote && (
          <p role="status" className="text-sm font-medium text-emerald-700">
            Goal saved.
          </p>
        )}
      </div>
      <p className="mt-3 text-sm text-slate-500">
        {hasSavedGoal
          ? "Your goal — change it any time."
          : "Starting goal — change it any time."}
      </p>
    </div>
  );
}
