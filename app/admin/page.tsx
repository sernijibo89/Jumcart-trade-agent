"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";
import { documentsForCorridor } from "@/lib/corridor-documents";
import { loadSavedChecks, type SavedCheck } from "@/lib/saved-checks";
import {
  checksLeft,
  checksUsed,
  freeLeft,
  isUnlimited,
  loadUsage,
  planLabel,
  type Plan,
  type Usage,
} from "@/lib/usage";
import {
  clearAllAnnouncements,
  clearAnnouncement,
  deleteAnnouncement,
  loadAnnouncement,
  loadAnnouncements,
  saveAnnouncement,
  type Announcement,
} from "@/lib/announcement";
import { shareCheckUrl } from "@/lib/share";
import { ADMIN_IMAGES } from "@/lib/admin-images";
import {
  CorridorBars,
  VerdictDonut,
  WeekBars,
} from "@/components/admin/AdminCharts";

const SITE_URL = "https://jumcart-tade-agent.vercel.app/";

// A picture that fails to load (for example, before the Dropbox folder
// link is public) hides itself instead of showing a broken image.
function AdminImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden || !src) return null;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setHidden(true)}
    />
  );
}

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

function formatDay(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "What users see" },
  { id: "checks", label: "Recent checks" },
  { id: "attention", label: "Needs attention" },
  { id: "corridors", label: "Corridors" },
  { id: "vouchers", label: "Vouchers" },
  { id: "messages", label: "Messages" },
];

export default function AdminPage() {
  const [checks, setChecks] = useState<SavedCheck[] | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [history, setHistory] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [announcementSent, setAnnouncementSent] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const [voucherPlan, setVoucherPlan] = useState<Plan>("pack");
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherBusy, setVoucherBusy] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [voucherCopied, setVoucherCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  function refreshAnnouncements() {
    setAnnouncement(loadAnnouncement());
    setHistory(loadAnnouncements());
  }

  useEffect(() => {
    setChecks(loadSavedChecks());
    setUsage(loadUsage());
    setAnnouncement(loadAnnouncement());
    setHistory(loadAnnouncements());
  }, []);

  const list = checks ?? [];
  const totalRun = usage ? checksUsed(usage) : 0;
  const todayCount = list.filter(
    (c) => new Date(c.date).toDateString() === new Date().toDateString(),
  ).length;
  const needsFix = list.filter((c) => c.fixCount > 0);
  const passTotal = list.reduce((n, c) => n + c.passCount, 0);
  const flagTotal = list.reduce((n, c) => n + c.flagCount, 0);
  const fixTotal = list.reduce((n, c) => n + c.fixCount, 0);

  const byCorridor = new Map<string, number>();
  list.forEach((c) =>
    byCorridor.set(c.corridor, (byCorridor.get(c.corridor) ?? 0) + 1),
  );
  const corridorBars = CORRIDORS.map((c) => ({
    label: corridorLabel(c),
    count: byCorridor.get(corridorLabel(c)) ?? 0,
  })).sort((a, b) => b.count - a.count);

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - i));
    const label = day.toLocaleDateString("en-GB", { weekday: "short" });
    const count = list.filter(
      (c) => new Date(c.date).toDateString() === day.toDateString(),
    ).length;
    return { label, count };
  });

  const corridorCards = CORRIDORS.map((c) => {
    const label = corridorLabel(c);
    const goodsCount = new Map<string, number>();
    list
      .filter((x) => x.corridor === label && x.goods)
      .forEach((x) =>
        goodsCount.set(x.goods, (goodsCount.get(x.goods) ?? 0) + 1),
      );
    let topGoods = "—";
    let topN = 0;
    goodsCount.forEach((n, g) => {
      if (n > topN) {
        topN = n;
        topGoods = g;
      }
    });
    return {
      label,
      scheme:
        c.originScheme === "etls"
          ? "ECOWAS ETLS"
          : c.originScheme === "eac"
            ? "EAC"
            : "AfCFTA",
      checks: byCorridor.get(label) ?? 0,
      papers: documentsForCorridor(c.id).length,
      topGoods,
      image: ADMIN_IMAGES[`corridor-${c.id}`] ?? "",
    };
  });

  const latest = list[0] ?? null;

  const kpis = [
    {
      label: "Checks run",
      value: String(totalRun),
      sub: `${todayCount} today`,
      alert: false,
    },
    {
      label: "Packs that need a fix",
      value: String(needsFix.length),
      sub:
        needsFix.length === 0
          ? "Every pack is clean"
          : "Open them below",
      alert: needsFix.length > 0,
    },
    {
      label: "Free checks used",
      value: usage ? `${usage.freeUsed} of 5` : "—",
      sub: usage ? `${freeLeft(usage)} free left` : "—",
      alert: false,
    },
    {
      label: "Current plan",
      value: usage ? planLabel(usage.plan) : "—",
      sub: usage
        ? isUnlimited(usage)
          ? "Unlimited checks"
          : `${checksLeft(usage)} checks left`
        : "—",
      alert: false,
    },
  ];

  function sendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    saveAnnouncement(title, message);
    refreshAnnouncements();
    setTitle("");
    setMessage("");
    setAnnouncementSent(true);
  }

  function clear() {
    clearAnnouncement();
    refreshAnnouncements();
    setAnnouncementSent(false);
  }

  function deleteOne(id: string) {
    deleteAnnouncement(id);
    refreshAnnouncements();
  }

  function clearAll() {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    clearAllAnnouncements();
    refreshAnnouncements();
    setAnnouncementSent(false);
    setConfirmClearAll(false);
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
      } else if (res.status === 503) {
        setVoucherError(
          "Voucher codes are not set up yet. In Vercel, add VOUCHER_SECRET as a Secret and redeploy — then codes work here.",
        );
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

  async function copyText(text: string, done: () => void) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const box = document.createElement("textarea");
        box.value = text;
        document.body.appendChild(box);
        box.select();
        ok = document.execCommand("copy");
        document.body.removeChild(box);
      } catch {
        ok = false;
      }
    }
    if (ok) done();
  }

  function downloadChecks() {
    if (list.length === 0) return;
    try {
      const blob = new Blob([JSON.stringify(list, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "jumcart-trade-checks.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // A download that fails must never break the page.
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:py-10">
        {/* Sidebar — desktop */}
        <aside className="sticky top-24 hidden h-fit w-60 shrink-0 lg:block">
          <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-card">
            <p className="font-display text-xl font-bold">Jumcart Trade</p>
            <p className="mt-1 text-sm font-semibold text-gold-400">
              Admin dashboard
            </p>
            <nav className="mt-6 space-y-1">
              {NAV.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-navy-800 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <Link
              href="/dashboard"
              className="mt-6 block rounded-full bg-gold-500 px-5 py-3 text-center text-sm font-bold text-navy-950 transition hover:bg-gold-400"
            >
              Open user dashboard →
            </Link>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Sign-in wall: OFF. Anyone with this link can open this page.
              The wall comes back later.
            </p>
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0 flex-1">
          {/* Mobile nav */}
          <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="whitespace-nowrap rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Header */}
          <div className="gold-rule" />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl font-bold text-navy-900">
                Admin
              </h1>
              <p className="mt-2 text-slate-600">
                {formatDay(new Date())} · This is your control room.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
            >
              Open user dashboard →
            </Link>
          </div>
          <div className="mt-4 rounded-xl border border-gold-300 bg-gold-100/60 px-5 py-4">
            <p className="text-sm font-bold text-navy-900">
              Direct access is on — the sign-in wall is paused.
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              Anyone with this link can open this page right now. We will
              put the wall back later. This page shows activity saved on this
              device — when Supabase is connected, it will show every user.
            </p>
          </div>
          <AdminImage
            src={ADMIN_IMAGES.banner}
            alt="African port at sunrise, with cranes, containers and a truck"
            className="mt-6 h-44 w-full rounded-2xl object-cover shadow-card sm:h-56"
          />

          {/* KPI cards */}
          <section
            id="overview"
            className="mt-8 grid scroll-mt-24 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
              >
                <p
                  className={`font-display text-4xl font-bold ${
                    kpi.alert ? "text-red-600" : "text-navy-900"
                  }`}
                >
                  {kpi.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  {kpi.label}
                </p>
                <p className="mt-1 text-sm text-slate-500">{kpi.sub}</p>
              </div>
            ))}
          </section>

          {/* Charts */}
          <section className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Checks by corridor
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Where the checks are coming from.
              </p>
              <div className="mt-5">
                {checks === null ? (
                  <p className="text-slate-500">Loading…</p>
                ) : (
                  <CorridorBars data={corridorBars} />
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Last 7 days
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                How busy each day was.
              </p>
              <div className="mt-5">
                {checks === null ? (
                  <p className="text-slate-500">Loading…</p>
                ) : (
                  <WeekBars data={weekData} />
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h2 className="font-display text-xl font-bold text-navy-900">
                What the checks found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Every pass, flag and fix across all checks.
              </p>
              <div className="mt-5">
                {checks === null ? (
                  <p className="text-slate-500">Loading…</p>
                ) : (
                  <VerdictDonut
                    pass={passTotal}
                    flag={flagTotal}
                    fix={fixTotal}
                  />
                )}
              </div>
            </div>
          </section>

          {/* What users see */}
          <section
            id="users"
            className="mt-8 scroll-mt-24 rounded-2xl bg-navy-900 p-7 text-white shadow-card sm:p-8"
          >
            <AdminImage
              src={ADMIN_IMAGES.handshake}
              alt="An exporter shaking hands with a buyer"
              className="mb-6 h-40 w-full rounded-xl object-cover"
            />
            <h2 className="font-display text-2xl font-bold">
              What your users see
            </h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate-300">
              The same numbers your buyers see on their dashboard. When they
              run a check, it lands here too.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-navy-800 p-5">
                <p className="text-sm font-semibold text-slate-400">Plan</p>
                <p className="mt-1 text-lg font-bold">
                  {usage ? planLabel(usage.plan) : "—"}
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  {usage
                    ? isUnlimited(usage)
                      ? "Unlimited checks"
                      : `${checksLeft(usage)} checks left`
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl bg-navy-800 p-5">
                <p className="text-sm font-semibold text-slate-400">
                  Free checks left
                </p>
                <p className="mt-1 text-lg font-bold">
                  {usage ? `${freeLeft(usage)} of 5` : "—"}
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  {usage ? `${usage.freeUsed} used` : "—"}
                </p>
              </div>
              <div className="rounded-xl bg-navy-800 p-5">
                <p className="text-sm font-semibold text-slate-400">
                  Latest check
                </p>
                <p className="mt-1 text-lg font-bold">
                  {latest ? latest.goods || "Untitled shipment" : "No checks yet"}
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  {latest ? `${latest.verdict} · ${formatDate(latest.date)}` : "Run the first check to see it here."}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-navy-800 p-5">
              <p className="text-sm font-semibold text-slate-400">
                Latest message to users
              </p>
              {history.length > 0 ? (
                <>
                  <p className="mt-1 text-lg font-bold">
                    {history[0].title}
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    {history[0].message} · {formatDate(history[0].at)}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-sm text-slate-300">
                  No message sent yet — send one in Messages below.
                </p>
              )}
              <p className="mt-3">
                <a
                  href="#messages"
                  className="text-sm font-semibold text-gold-400 underline"
                >
                  Go to Messages ↓
                </a>
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/dashboard"
                className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
              >
                Open user dashboard →
              </Link>
              <Link
                href="/check"
                className="rounded-full border border-slate-500 px-7 py-3.5 font-semibold text-white transition hover:border-gold-400"
              >
                Run a check →
              </Link>
            </div>
          </section>

          {/* Recent checks */}
          <section id="checks" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-3xl font-bold text-navy-900">
              Recent checks
            </h2>
            <p className="mt-2 text-slate-600">
              The newest first. Open any report to see exactly what the
              exporter saw.
            </p>
            {checks === null ? (
              <p className="mt-6 text-slate-500">Loading…</p>
            ) : list.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-card">
                <AdminImage
                  src={ADMIN_IMAGES.emptyChecks}
                  alt="An open box with papers — no checks yet"
                  className="mx-auto mb-6 h-40 w-full max-w-sm rounded-xl object-cover"
                />
                <p className="font-display text-2xl font-bold text-navy-900">
                  No checks yet
                </p>
                <p className="mt-3 text-slate-600">
                  When someone runs a check on this device, it shows up here.
                </p>
                <Link
                  href="/check"
                  className="mt-6 inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                >
                  Run the first check →
                </Link>
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">Corridor</th>
                      <th className="px-4 py-3 font-semibold">Goods</th>
                      <th className="px-4 py-3 font-semibold">Verdict</th>
                      <th className="px-4 py-3 font-semibold">
                        Pass · Look · Fix
                      </th>
                      <th className="px-4 py-3 font-semibold">Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((check) => (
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
                          {check.passCount} · {check.flagCount} ·{" "}
                          {check.fixCount}
                        </td>
                        <td className="px-4 py-3">
                          <a
                            href={shareCheckUrl(check)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-gold-700 underline"
                          >
                            View →
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Needs attention */}
          <section id="attention" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-3xl font-bold text-navy-900">
              Needs attention
            </h2>
            <p className="mt-2 text-slate-600">
              Packs with something to fix. These are the ones that would get
              stuck at the border.
            </p>
            {checks === null ? (
              <p className="mt-6 text-slate-500">Loading…</p>
            ) : needsFix.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center shadow-card">
                <p className="font-display text-2xl font-bold text-emerald-900">
                  Nothing needs a fix
                </p>
                <p className="mt-3 text-emerald-800">
                  Every pack checked so far is clean.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <AdminImage
                  src={ADMIN_IMAGES.stuckGate}
                  alt="A truck stopped at a border gate with papers to fix"
                  className="h-40 w-full rounded-2xl object-cover shadow-card"
                />
                {needsFix.map((check) => {
                  const firstFix = (check.findings ?? []).find(
                    (f) => f.result === "fix",
                  );
                  return (
                    <div
                      key={check.id}
                      className="rounded-2xl border border-red-200 bg-white p-6 shadow-card"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-bold text-navy-900">
                          {check.goods || "Untitled shipment"}
                        </h3>
                        <span className="text-sm text-slate-500">
                          {formatDate(check.date)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">
                        {check.corridor} · {check.verdict}
                      </p>
                      {firstFix && (
                        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3">
                          <p className="text-sm font-bold text-red-800">
                            What to fix first
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-red-900">
                            {firstFix.check}: {firstFix.explanation}
                          </p>
                        </div>
                      )}
                      <p className="mt-4">
                        <a
                          href={shareCheckUrl(check)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-gold-700 underline"
                        >
                          View full report →
                        </a>
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Corridors */}
          <section id="corridors" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-3xl font-bold text-navy-900">
              Corridors
            </h2>
            <p className="mt-2 text-slate-600">
              All five live routes, how busy each one is, and how many papers
              it needs.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {corridorCards.map((c) => (
                <div
                  key={c.label}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
                >
                  <AdminImage
                    src={c.image}
                    alt={`Goods moving on the ${c.label} route`}
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-navy-900">
                        {c.label}
                      </h3>
                      <span className="rounded-full border border-gold-300 bg-gold-100/60 px-3 py-1 text-xs font-bold text-navy-900">
                        {c.scheme}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">
                      <span className="font-bold text-navy-900">{c.checks}</span>{" "}
                      check{c.checks === 1 ? "" : "s"} ·{" "}
                      <span className="font-bold text-navy-900">{c.papers}</span>{" "}
                      papers to get
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Top goods: {c.topGoods}
                    </p>
                    <p className="mt-4">
                      <Link
                        href="/corridors"
                        className="text-sm font-semibold text-gold-700 underline"
                      >
                        Open corridor →
                      </Link>
                    </p>
                  </div>
                </div>
              ))}
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 shadow-card">
                <h3 className="text-lg font-bold text-navy-900">
                  Want a new route?
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Exporters keep asking for new routes. See what is asked
                  for, and open the ones with the most love.
                </p>
                <p className="mt-4">
                  <Link
                    href="/request-corridor"
                    className="text-sm font-semibold text-gold-700 underline"
                  >
                    See corridor asks →
                  </Link>
                </p>
              </div>
            </div>
          </section>

          {/* Voucher codes */}
          <section
            id="vouchers"
            className="mt-10 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Voucher codes
            </h2>
            <div className="mt-2 flex items-start gap-5">
              <p className="flex-1 leading-relaxed text-slate-600">
                Make a code for a plan and send it to the person who paid. They
                enter the code on their dashboard and their checks are ready.
                One code per plan — anyone with the code can use it. Single-use
                codes come with the Supabase upgrade.
              </p>
              <AdminImage
                src={ADMIN_IMAGES.broker}
                alt="A friendly broker at a desk with a laptop"
                className="hidden h-28 w-40 shrink-0 rounded-xl object-cover sm:block"
              />
            </div>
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
                  onClick={() =>
                    copyText(voucherCode, () => setVoucherCopied(true))
                  }
                  className="rounded-full bg-navy-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  {voucherCopied ? "Copied ✓" : "Copy code"}
                </button>
              </div>
            )}
          </section>

          {/* Messages */}
          <section
            id="messages"
            className="mt-10 scroll-mt-24 rounded-2xl border border-gold-200 bg-gold-100/50 p-7 shadow-card sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Message users on the site
            </h2>
            <p className="mt-2 leading-relaxed text-slate-700">
              Send a short message that shows at the top of every page for
              anyone on the site, and in the Notifications tab of their
              dashboard. Use it to tell users what to do, or to warn them
              about a problem. Messages you send here appear in the
              user&apos;s Notifications tab on this device.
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
                <p
                  role="status"
                  className="text-sm font-medium text-emerald-700"
                >
                  Sent — it shows at the top of every page and in the
                  user&apos;s Notifications tab until you clear it.
                </p>
              )}
            </form>
            <div className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Messages you sent
                </h3>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-sm font-semibold text-red-700 underline"
                  >
                    {confirmClearAll
                      ? "Tap again to clear all messages"
                      : "Clear all messages"}
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">
                  No messages sent yet. The last 10 messages you send show
                  up here.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {history.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-bold text-navy-900">
                          {item.title}
                        </p>
                        <span className="text-sm text-slate-500">
                          {formatDate(item.at)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {item.message}
                      </p>
                      <button
                        type="button"
                        onClick={() => deleteOne(item.id)}
                        className="mt-2 text-sm font-semibold text-gold-700 underline"
                      >
                        Delete this message
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-sm text-slate-600">
                The newest 10 messages are kept. Deleting one takes it off
                the site and out of the user&apos;s Notifications tab.
              </p>
            </div>
          </section>

          {/* Quick actions */}
          <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/check"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:border-gold-500"
            >
              <p className="font-bold text-navy-900">Run a check →</p>
              <p className="mt-1 text-sm text-slate-500">
                About two minutes
              </p>
            </Link>
            <button
              type="button"
              onClick={downloadChecks}
              disabled={list.length === 0}
              className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-card transition hover:border-gold-500 disabled:opacity-50"
            >
              <p className="font-bold text-navy-900">Download checks ↓</p>
              <p className="mt-1 text-sm text-slate-500">
                All checks as a file
              </p>
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(SITE_URL, () => {
                  setLinkCopied(true);
                  window.setTimeout(() => setLinkCopied(false), 2000);
                })
              }
              className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-card transition hover:border-gold-500"
            >
              <p className="font-bold text-navy-900">
                {linkCopied ? "Site link copied ✓" : "Copy site link"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Share it anywhere
              </p>
            </button>
            <Link
              href="/pricing"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:border-gold-500"
            >
              <p className="font-bold text-navy-900">See pricing →</p>
              <p className="mt-1 text-sm text-slate-500">
                $10 · $39 · $49 · $199
              </p>
            </Link>
          </section>

          <p className="mt-10 text-sm text-slate-500">
            Shows activity saved on this device. When Supabase is connected,
            this page will show every user, not just this device.
          </p>
        </div>
      </div>
    </div>
  );
}
