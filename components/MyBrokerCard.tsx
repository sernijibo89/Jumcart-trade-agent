// "My broker" — the broker this exporter works with. Saved here so
// the check page can send a pack straight to them. Plain text only:
// a name and a way to reach them. When accounts arrive, the broker
// can see the packs shared with them — for now, sharing is the link,
// and the card says so.

"use client";

import { useEffect, useRef, useState } from "react";
import {
  EMPTY_MY_BROKER,
  clearMyBroker,
  loadMyBroker,
  saveMyBroker,
  type MyBroker,
} from "@/lib/my-broker";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200";

export default function MyBrokerCard() {
  const [broker, setBroker] = useState<MyBroker>(EMPTY_MY_BROKER);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const stored = loadMyBroker();
    if (stored) setBroker(stored);
  }, []);

  function set<K extends keyof MyBroker>(key: K, value: MyBroker[K]) {
    setBroker((b) => ({ ...b, [key]: value }));
    setSaved(false);
  }

  function save() {
    saveMyBroker(broker);
    setSaved(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaved(false), 2500);
  }

  function remove() {
    clearMyBroker();
    setBroker(EMPTY_MY_BROKER);
    setSaved(false);
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
      <h2 className="font-display text-2xl font-bold text-navy-900">
        My broker
      </h2>
      <p className="mt-2 leading-relaxed text-slate-600">
        The broker you work with. Save their name and number once, and the
        check page can send your pack straight to them. When accounts
        arrive, your broker will see the packs you share — for now,
        sharing is the link.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-navy-900">
            Broker name
          </label>
          <input
            type="text"
            value={broker.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Adaeze Okafor"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-navy-900">
            Phone (WhatsApp)
          </label>
          <input
            type="tel"
            value={broker.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="e.g. +234 800 000 0000"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-navy-900">
            Email
          </label>
          <input
            type="email"
            value={broker.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="e.g. adaeze@okaforclearing.com"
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
          {saved ? "Saved ✓" : "Save my broker"}
        </button>
        <button
          type="button"
          onClick={remove}
          className="text-sm font-semibold text-slate-500 underline transition hover:text-navy-900"
        >
          Remove my broker
        </button>
      </div>
    </section>
  );
}
