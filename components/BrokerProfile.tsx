"use client";

import { useEffect, useRef, useState } from "react";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";
import {
  EMPTY_PROFILE,
  clearBrokerProfile,
  loadBrokerProfile,
  saveBrokerProfile,
  type BrokerProfile,
} from "@/lib/broker-profile";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200";

// The broker's own details, saved on this device only — no account,
// no payment. Sign-in and monthly billing come later.
export default function BrokerProfile() {
  const [profile, setProfile] = useState<BrokerProfile>(EMPTY_PROFILE);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load the saved profile once, after the page loads.
  useEffect(() => {
    const stored = loadBrokerProfile();
    if (stored) setProfile(stored);
  }, []);

  function set<K extends keyof BrokerProfile>(key: K, value: BrokerProfile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
    setSaved(false);
  }

  function save() {
    saveBrokerProfile(profile);
    setSaved(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaved(false), 2500);
  }

  function remove() {
    clearBrokerProfile();
    setProfile(EMPTY_PROFILE);
    setSaved(false);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <h2 className="font-display text-xl font-bold text-navy-900">
        My broker profile (this device)
      </h2>
      <p className="mt-2 leading-relaxed text-slate-600">
        Saved on this device only. Sign-in and monthly billing come later.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-navy-900">
            Your name
          </label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Adaeze Okafor"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-navy-900">
            Company
          </label>
          <input
            type="text"
            value={profile.company}
            onChange={(e) => set("company", e.target.value)}
            placeholder="e.g. Okafor Clearing Ltd"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-navy-900">
            Email
          </label>
          <input
            type="email"
            value={profile.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="e.g. adaeze@okaforclearing.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-navy-900">
            Phone
          </label>
          <input
            type="tel"
            value={profile.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="e.g. +234 800 000 0000"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-navy-900">
            Usual corridor
          </label>
          <select
            value={profile.usualCorridor}
            onChange={(e) => set("usualCorridor", e.target.value)}
            className={inputClass}
          >
            <option value="">Pick your usual route</option>
            {CORRIDORS.map((c) => (
              <option key={c.id} value={c.id}>
                {corridorLabel(c)}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-navy-900">
            Notes (optional)
          </label>
          <textarea
            value={profile.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="e.g. my usual shippers"
            rows={3}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={save}
          className="rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
        >
          {saved ? "Saved ✓" : "Save my profile"}
        </button>
        <button
          type="button"
          onClick={remove}
          className="text-sm font-semibold text-slate-500 underline transition hover:text-navy-900"
        >
          Remove my profile
        </button>
      </div>
    </section>
  );
}
