"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  clearAnnouncement,
  loadAnnouncement,
  saveAnnouncement,
  type Announcement,
} from "@/lib/announcement";
import { loadSavedChecks, type SavedCheck } from "@/lib/saved-checks";
import {
  checksUsed,
  loadUsage,
  planLabel,
  type Plan,
  type Usage,
} from "@/lib/usage";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function AdminPage() {
  const [checks, setChecks] = useState<SavedCheck[] | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [announcementSent, setAnnouncementSent] = useState(false);

  const [voucherPlan, setVoucherPlan] = useState<Plan>("pack");
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherBusy, setVoucherBusy] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [voucherCopied, setVoucherCopied] = useState(false);

  useEffect(() => {
    setChecks(loadSavedChecks());
    setUsage(loadUsage());
    setAnnouncement(loadAnnouncement());
  }, []);

  const totalRun = usage ? checksUsed(usage) : 0;
  const byCorridor = new Map<string, number>();
  (checks ?? []).forEach((c) => {
    byCorridor.set(c.corridor, (byCorridor.get(c.corridor) ?? 0) + 1);
  });

  function sendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const saved = saveAnnouncement(title, message);
    setAnnouncement(saved);
    setTitle("");
    setMessage("");
    setAnnouncementSent(true);
  }

  function clear() {
    clearAnnouncement();
    setAnnouncement(null);
    setAnnouncementSent(false);
  }

  async function generateVoucher() {
    setVoucherBusy(true);
    setVoucherError("");
    setVoucherCode("");
    setVoucherCopied(false);
    try {
      const res = await fetch("/api/voucher", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: voucherPlan }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        error?: string;
      };
      if (res.ok && data.ok && data.code) {
        setVoucherCode(data.code);
      } else {
        setVoucherError(
          data.error ?? "Could not make a code. Please try again.",
        );
      }
    } catch {
      setVoucherError("Could not reach the server. Please try again.");
    } finally {
      setVoucherBusy(false);
    }
  }

  async function copyVoucher() {
    try {
      await navigator.clipboard.writeText(voucherCode);
    } catch {
      const box = document.createElement("textarea");
      box.value = voucherCode;
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      document.body.removeChild(box);
    }
    setVoucherCopied(true);
  }

  const stats = [
    { label: "Checks run", value: String(totalRun) },
    {
      label: "Free checks used",
      value: usage ? String(usage.freeUsed) : "—",
    },
    {
      label: "Paid checks bought",
      value: usage ? String(usage.paidBought) : "—",
    },
    {
      label: "Current plan",
      value: usage ? planLabel(usage.plan) : "—",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <h1 className="font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
            Admin
          </h1>
          <a
            href="/api/auth/signout"
            className="ml-auto text-sm font-semibold text-slate-500 underline transition hover:text-navy-900"
          >
            Sign out
          </a>
        </div>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          What is happening on the site, your voucher codes, and messages to
          users.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Shows activity saved on this device.
        </p>

        {/* Overview */}
        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
            >
              <p className="font-display text-4xl font-bold text-navy-900">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </section>

        {/* Checks by corridor */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Checks by corridor
          </h2>
          {checks === null ? (
            <p className="mt-4 text-slate-500">Loading…</p>
          ) : byCorridor.size === 0 ? (
            <p className="mt-4 text-slate-600">
              No checks yet. When someone runs a check on this device, the
              corridor shows up here.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {Array.from(byCorridor.entries())
                .sort((a, b) => b[1] - a[1])
                .map(([corridor, count]) => (
                  <li
                    key={corridor}
                    className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-3"
                  >
                    <span className="font-semibold text-navy-900">
                      {corridor}
                    </span>
                    <span className="text-sm text-slate-600">
                      {count} check{count === 1 ? "" : "s"}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </section>

        {/* Recent checks */}
        <section className="mt-10">
          <h2 className="font-display text-3xl font-bold text-navy-900">
            Recent checks
          </h2>
          {checks === null ? (
            <p className="mt-6 text-slate-500">Loading…</p>
          ) : checks.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center text-slate-600 shadow-card">
              No checks yet.
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 shadow-card">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Corridor</th>
                    <th className="px-4 py-3 font-semibold">Goods</th>
                    <th className="px-4 py-3 font-semibold">Verdict</th>
                    <th className="px-4 py-3 font-semibold">Pass · Look · Fix</th>
                  </tr>
                </thead>
                <tbody>
                  {checks.map((check) => (
                    <tr
                      key={check.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(check.date)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-navy-900">
                        {check.corridor}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {check.goods || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {check.verdict}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {check.passCount} · {check.flagCount} · {check.fixCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Voucher generator */}
        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Voucher codes
          </h2>
          <p className="mt-2 leading-relaxed text-slate-600">
            Make a code for a plan and send it to the person who paid. They
            enter the code on their dashboard and their checks are ready.
          </p>
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="voucher-plan"
                className="block text-sm font-semibold text-navy-900"
              >
                Plan
              </label>
              <select
                id="voucher-plan"
                value={voucherPlan}
                onChange={(e) =>
                  setVoucherPlan(e.target.value as Plan)
                }
                className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              >
                <option value="single">1 check — $10</option>
                <option value="pack">5 checks — $39</option>
                <option value="broker">Broker plan — $49</option>
                <option value="broker-monthly">Broker monthly — $199</option>
              </select>
            </div>
            <button
              type="button"
              onClick={generateVoucher}
              disabled={voucherBusy}
              className="rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60"
            >
              {voucherBusy ? "Making…" : "Generate code"}
            </button>
          </div>
          {voucherError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {voucherError}
            </p>
          )}
          {voucherCode && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-gold-200 bg-gold-100/60 px-5 py-4">
              <span className="font-mono text-xl font-bold tracking-wider text-navy-900">
                {voucherCode}
              </span>
              <button
                type="button"
                onClick={copyVoucher}
                className="rounded-full bg-navy-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-800"
              >
                {voucherCopied ? "Copied ✓" : "Copy code"}
              </button>
            </div>
          )}
        </section>

        {/* Ping users on the site */}
        <section className="mt-12 rounded-2xl border border-gold-200 bg-gold-100/50 p-7 shadow-card sm:p-8">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Ping users on the site
          </h2>
          <p className="mt-2 leading-relaxed text-slate-700">
            Send a short message that shows at the top of every page for
            anyone on the site. Use it to tell users what to do, or to warn
            them about a problem.
          </p>
          {announcement && (
            <div className="mt-5 rounded-xl border border-gold-300 bg-white px-5 py-4">
              <p className="text-sm font-bold text-navy-900">
                Live now: {announcement.title}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {announcement.message}
              </p>
              <button
                type="button"
                onClick={clear}
                className="mt-3 text-sm font-semibold text-gold-700 underline"
              >
                Clear this message
              </button>
            </div>
          )}
          <form onSubmit={sendAnnouncement} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="announcement-title"
                className="block text-sm font-semibold text-navy-900"
              >
                Title
              </label>
              <input
                id="announcement-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Checks are back to normal"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              />
            </div>
            <div>
              <label
                htmlFor="announcement-message"
                className="block text-sm font-semibold text-navy-900"
              >
                Message
              </label>
              <textarea
                id="announcement-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                placeholder="e.g. If your check did not save, run it again — it takes two minutes."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              />
            </div>
            <button
              type="submit"
              disabled={!title.trim() || !message.trim()}
              className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:opacity-60"
            >
              Send to users on the site
            </button>
            {announcementSent && (
              <p role="status" className="text-sm font-medium text-emerald-700">
                Sent — it shows at the top of every page until you clear it.
              </p>
            )}
          </form>
        </section>

        <p className="mt-10">
          <Link
            href="/dashboard"
            className="font-semibold text-gold-700 underline"
          >
            Back to my dashboard →
          </Link>
        </p>
      </main>
    </div>
  );
}
