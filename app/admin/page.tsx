"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";
import { documentsForCorridor } from "@/lib/corridor-documents";
import { loadSavedChecks, type SavedCheck } from "@/lib/saved-checks";
import {
  FREE_CHECKS,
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
import {
  PLAN_PRICES,
  deleteTransaction,
  loadTransactions,
  planName,
  recordTransaction,
  totalsByPlan,
  totalMoney,
  type PaidPlan,
  type Transaction,
  type TransactionMethod,
} from "@/lib/transactions";
import { buildStatementPdf, statementPdfFilename } from "@/lib/statement-pdf";
import {
  payscribeConfigured,
  nombaConfigured,
  paystackConfigured,
} from "@/lib/payments";
import { loadBrokerProfile, type BrokerProfile } from "@/lib/broker-profile";
import { ADMIN_IMAGES } from "@/lib/admin-images";
import {
  loadLiveChecks,
  loadLocalLiveChecks,
  toLiveCheck,
  topFailReasons,
  trustScore,
  type LiveCheck,
} from "@/lib/live-data";
import { stuckDaysSince, stuckText } from "@/lib/stuck-clock";
import {
  CorridorBars,
  VerdictDonut,
  WeekBars,
} from "@/components/admin/AdminCharts";
import OwnerCheck from "@/components/OwnerCheck";
import UsersList from "@/components/admin/UsersList";
import MessageUser from "@/components/admin/MessageUser";
import MoneyGoalBar from "@/components/admin/MoneyGoalBar";
import YcProofCard from "@/components/admin/YcProofCard";

const SITE_URL = "https://www.jumcart.com/";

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
  { id: "owner-checks", label: "Owner checks" },
  { id: "money", label: "Money" },
  { id: "users", label: "What users see" },
  { id: "checks", label: "Recent checks" },
  { id: "attention", label: "Needs attention" },
  { id: "border-truth", label: "Why packs fail" },
  { id: "corridors", label: "Corridors" },
  { id: "brokers", label: "Top brokers" },
  { id: "proof", label: "Proof wall" },
  { id: "vouchers", label: "Vouchers" },
  { id: "api-keys", label: "API keys" },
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
  const [voucherEmail, setVoucherEmail] = useState("");
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherBusy, setVoucherBusy] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [voucherCopied, setVoucherCopied] = useState(false);
  const [vouchersList, setVouchersList] = useState<
    Array<{
      id: string;
      codePrefix: string;
      plan: string;
      checksTotal: number;
      buyerEmail: string | null;
      redeemedBy: string | null;
      redeemedAt: string | null;
      createdAt: string;
    }>
  >([]);

  // API keys — one key per plan, from /api/admin/api-keys.
  interface ApiKeyInfo {
    plan: string;
    label: string;
    limitLine: string;
    key: string;
    limit: number | null;
    monthlyDays: number | null;
    used: number | null;
    firstSeen: string | null;
  }
  const [apiKeys, setApiKeys] = useState<ApiKeyInfo[] | null>(null);
  const [apiKeysError, setApiKeysError] = useState("");
  const [apiKeyCopied, setApiKeyCopied] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  // Money
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [brokerProfile, setBrokerProfile] = useState<BrokerProfile | null>(
    null,
  );
  const [payDate, setPayDate] = useState("");
  const [payPlan, setPayPlan] = useState<PaidPlan>("single");
  const [payAmount, setPayAmount] = useState(String(PLAN_PRICES.single));
  const [payMethod, setPayMethod] =
    useState<TransactionMethod>("bank transfer");
  const [payNote, setPayNote] = useState("");
  const [paySaved, setPaySaved] = useState(false);
  const [stmtFrom, setStmtFrom] = useState("");
  const [stmtTo, setStmtTo] = useState("");
  const [stmtBusy, setStmtBusy] = useState(false);
  const [copiedFollowUp, setCopiedFollowUp] = useState("");
  const [proofCopied, setProofCopied] = useState(false);
  const [reminderCopied, setReminderCopied] = useState(false);
  // Live checks — the shared table when it is there, this device's
  // checks otherwise. Used for Border Truth and the proof counts.
  const [liveChecks, setLiveChecks] = useState<LiveCheck[] | null>(null);

  function refreshTransactions() {
    setTransactions(loadTransactions());
  }

  function refreshAnnouncements() {
    setAnnouncement(loadAnnouncement());
    setHistory(loadAnnouncements());
  }

  useEffect(() => {
    setChecks(loadSavedChecks());
    setUsage(loadUsage());
    setAnnouncement(loadAnnouncement());
    setHistory(loadAnnouncements());
    setTransactions(loadTransactions());
    setBrokerProfile(loadBrokerProfile());
    loadLiveChecks()
      .then((r) => setLiveChecks(r.checks))
      .catch(() => setLiveChecks(loadLocalLiveChecks()));
    fetch("/api/admin/api-keys", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          keys?: ApiKeyInfo[];
          error?: string;
        };
        if (!res.ok) {
          setApiKeysError(
            data.error ?? "API keys could not load.",
          );
          return;
        }
        setApiKeys(Array.isArray(data.keys) ? data.keys : []);
      })
      .catch(() =>
        setApiKeysError("Could not reach the server. Please try again."),
      );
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

  // Money — real payments only, from the transactions list.
  const txList = transactions ?? [];
  const moneyTotal = totalMoney(txList);
  const moneyByPlan = totalsByPlan(txList);
  const flutterwaveOn = payscribeConfigured();
  const nombaOn = nombaConfigured();
  const paystackOn = paystackConfigured();

  // Live list for the counts — the shared table when it is there,
  // this device's checks otherwise. The Today card and the Proof
  // wall both read this one list, so they can never disagree about
  // the same checks.
  const liveList = liveChecks ?? list.map(toLiveCheck);

  // Today, for the morning digest card — from the same live list as
  // the Proof wall. "Passed" means one thing everywhere on the site:
  // fixCount === 0, nothing needs a fix.
  const todayStr = new Date().toDateString();
  const checksToday = liveList.filter(
    (c) => new Date(c.date).toDateString() === todayStr,
  );
  const passedToday = checksToday.filter((c) => c.fixCount === 0).length;
  const moneyToday = txList
    .filter((t) => new Date(t.date).toDateString() === todayStr)
    .reduce((n, t) => n + t.amount, 0);

  // Top exporters, by checks run on this device.
  const exporterCounts = new Map<string, number>();
  list.forEach((c) => {
    if (c.exporterName) {
      exporterCounts.set(
        c.exporterName,
        (exporterCounts.get(c.exporterName) ?? 0) + 1,
      );
    }
  });
  const topExporters = Array.from(exporterCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Trust score — from this device's broker checks only. A score
  // belongs to one broker, and the shared table does not carry a
  // broker name yet.
  const brokerScore = trustScore(list.map(toLiveCheck));

  // Stuck packs — total stuck days across this device's checks. The
  // shared table does not carry stuck dates, so this is local only.
  const stuckChecks = list.filter(
    (c) => stuckDaysSince(c.stuckSince) !== null,
  );
  const stuckDaysTotal = stuckChecks.reduce(
    (n, c) => n + (stuckDaysSince(c.stuckSince) ?? 0),
    0,
  );

  // Proof wall — real counts only, from the live list.
  const packsPassed = liveList.filter((c) => c.fixCount === 0).length;
  const corridorsServed = new Set(liveList.map((c) => c.corridor)).size;
  const liveChecksRun = liveList.length;

  // Broker-plan payments — real payments only, from the
  // transactions list. Broker plan + Broker monthly.
  const brokerPayments = txList.filter(
    (t) => t.plan === "broker" || t.plan === "broker-monthly",
  ).length;

  // A plan picked but never paid for. Only one can exist at a time,
  // and the date it was picked was never saved.
  const pendingPlan =
    usage?.pendingPlan && usage.pendingPlan !== "free"
      ? (usage.pendingPlan as PaidPlan)
      : null;
  const pendingNote = pendingPlan
    ? `Someone picked the ${planName(pendingPlan)} ($${PLAN_PRICES[pendingPlan]}) but did not pay yet. ${
"Payment links are live — the next buyer can pay."
      }`
    : "";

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
          ? "Nothing needs a fix"
          : "Open them below",
      alert: needsFix.length > 0,
    },
    {
      label: "Free checks used",
      value: usage ? `${usage.freeUsed} of ${FREE_CHECKS}` : "—",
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
    {
      label: "Money made",
      value: `$${moneyTotal.toLocaleString("en-US")}`,
      sub:
        txList.length === 0
          ? "No payments yet"
          : `${txList.length} payment${txList.length === 1 ? "" : "s"}`,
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

  function recordPayment(e: React.FormEvent) {
    e.preventDefault();
    const amount = Math.floor(Number(payAmount));
    if (!Number.isFinite(amount) || amount < 0) return;
    const iso = payDate
      ? new Date(`${payDate}T12:00:00`).toISOString()
      : new Date().toISOString();
    if (Number.isNaN(new Date(iso).getTime())) return;
    const saved = recordTransaction({
      plan: payPlan,
      amount,
      method: payMethod,
      note: payNote,
      date: iso,
    });
    if (!saved) return;
    refreshTransactions();
    setPayNote("");
    setPaySaved(true);
    window.setTimeout(() => setPaySaved(false), 3000);
  }

  function removeTransaction(id: string) {
    deleteTransaction(id);
    refreshTransactions();
  }

  function downloadStatement() {
    setStmtBusy(true);
    try {
      const doc = buildStatementPdf(txList, stmtFrom || null, stmtTo || null);
      doc.save(statementPdfFilename(stmtTo || null));
    } catch {
      // A failed download must never break the page.
    } finally {
      setStmtBusy(false);
    }
  }

  // Plain-words follow-up for a pack that needs a fix. No contact is
  // ever invented — the checks do not store phone numbers.
  function followUpText(check: SavedCheck): string {
    const firstFix = (check.findings ?? []).find(
      (f) => f.result === "fix",
    );
    const base = `Hello — this is Jumcart Trade. Your pack for ${check.goods || "your shipment"} on ${check.corridor} needs a fix before your broker can file it.`;
    const fix = firstFix
      ? ` ${firstFix.check}: ${firstFix.explanation}`
      : ` Open your dashboard to review what needs fixing: ${SITE_URL}/dashboard`;
    return `${base}${fix} Fix it and run the check again — it takes two minutes: ${SITE_URL}/check`;
  }

  function whatsappUrl(check: SavedCheck): string {
    return `https://wa.me/?text=${encodeURIComponent(followUpText(check))}`;
  }

  async function refreshVouchers() {
    try {
      const res = await fetch("/api/voucher", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        vouchers?: typeof vouchersList;
      };
      if (res.ok && data.ok && Array.isArray(data.vouchers)) {
        setVouchersList(data.vouchers);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    refreshVouchers();
  }, []);

  async function generateVoucher() {
    setVoucherBusy(true);
    setVoucherError("");
    setVoucherCode("");
    setVoucherCopied(false);
    try {
      const res = await fetch("/api/voucher", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          plan: voucherPlan,
          buyerEmail: voucherEmail.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        error?: string;
      };
      if (res.ok && data.ok && data.code) {
        setVoucherCode(data.code);
        setVoucherEmail("");
        refreshVouchers();
      } else if (res.status === 503) {
        setVoucherError(
          "Voucher codes could not load. Sign in as admin and try again.",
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
            <a
              href="/api/auth/signout"
              className="mt-3 block rounded-full border border-white/30 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
            >
              Log out
            </a>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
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
            <a
              href="/api/auth/signout"
              className="rounded-full border border-slate-300 px-6 py-3 font-semibold text-navy-900 transition hover:border-gold-500"
            >
              Log out
            </a>
          </div>
          <AdminImage
            src={ADMIN_IMAGES.banner}
            alt="African port at sunrise, with cranes, containers and a truck"
            className="mt-6 h-44 w-full rounded-2xl object-cover shadow-card sm:h-56"
          />

          {/* Today — the morning digest card */}
          <section className="mt-6 rounded-2xl bg-navy-900 p-7 text-white shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-bold">
              Today — {formatDay(new Date())}
            </h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate-300">
              Your morning picture — today&apos;s checks, packs and money.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-navy-800 p-5">
                <p className="font-display text-3xl font-bold text-gold-400">
                  {checksToday.length}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-300">
                  Checks today
                </p>
              </div>
              <div className="rounded-xl bg-navy-800 p-5">
                <p className="font-display text-3xl font-bold text-gold-400">
                  {passedToday}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-300">
                  Packs passed today
                </p>
              </div>
              <div className="rounded-xl bg-navy-800 p-5">
                <p className="font-display text-3xl font-bold text-gold-400">
                  ${moneyToday.toLocaleString("en-US")}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-300">
                  Money recorded today
                </p>
              </div>
              <div className="rounded-xl bg-navy-800 p-5">
                <p className="font-display text-3xl font-bold text-gold-400">
                  {history.length}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-300">
                  Messages sent
                </p>
              </div>
            </div>
            {stuckChecks.length > 0 && (
              <p className="mt-5 text-sm font-bold text-red-300">
                {stuckChecks.length} pack
                {stuckChecks.length === 1 ? "" : "s"} stuck right now.{" "}
                {stuckText(stuckDaysTotal)}
              </p>
            )}
          </section>


          {/* KPI cards */}
          <section
            id="overview"
            className="mt-8 grid scroll-mt-24 gap-4 sm:grid-cols-2 xl:grid-cols-5"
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

          {/* Owner checks — the owner's own test bench: unlimited
              checks on any corridor, no plan, no payment, never
              counted in the business numbers. */}
          <section id="owner-checks" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Owner checks
            </h2>
            <div className="mt-4">
              <OwnerCheck />
            </div>
          </section>

          {/* Users */}
          <section id="users" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-3xl font-bold text-navy-900">Users</h2>
            <p className="mt-2 text-slate-600">Every account, their plan and checks — live from the database.</p>
            <div className="mt-6"><UsersList /></div>
            <div className="mt-6"><MessageUser /></div>
          </section>

          {/* Money */}
          <section id="money" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-3xl font-bold text-navy-900">
              Money
            </h2>
            <p className="mt-2 text-slate-600">
Real money in only — Flutterwave payments, vouchers and payments you record. Nothing is guessed.
            </p>

            {/* Payment setup status */}
            <div
              className={`mt-6 rounded-xl border px-5 py-4 ${
                flutterwaveOn
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-gold-300 bg-gold-100/60"
              }`}
            >
              <p className="text-sm font-bold text-navy-900">
"Payments are live — Flutterwave links are wired and buying is open."
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
"Buyers pay in USD on Flutterwave: $10 single, $39 pack, $49 broker, $199 monthly. After each payment, send them a voucher code — when they use it, the money shows up here."
              </p>
              {(nombaOn || paystackOn) && (
                <p className="mt-1 text-sm text-slate-700">
                  {nombaOn ? "Nomba link is set. " : ""}
                  {paystackOn ? "Paystack is set. " : ""}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-card">
                <p className="font-display text-4xl font-bold text-gold-400">
                  ${moneyTotal.toLocaleString("en-US")}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-300">
                  Total money in
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {txList.length === 0
                    ? "No payments yet"
                    : `${txList.length} payment${txList.length === 1 ? "" : "s"}`}
                </p>
              </div>
              {(["single", "pack", "broker", "broker-monthly"] as PaidPlan[]).map(
                (p) => (
                  <div
                    key={p}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
                  >
                    <p className="font-display text-3xl font-bold text-navy-900">
                      ${moneyByPlan[p].total.toLocaleString("en-US")}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-500">
                      {planName(p)} — ${PLAN_PRICES[p]}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {moneyByPlan[p].count} payment
                      {moneyByPlan[p].count === 1 ? "" : "s"}
                    </p>
                  </div>
                ),
              )}
            </div>

            <MoneyGoalBar moneyTotal={moneyTotal} />

            {txList.length === 0 && (
              <p className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-600 shadow-card">
                <span className="font-bold text-navy-900">
                  $0 so far — no payments recorded yet.{" "}
                </span>
"No one has paid yet. When a buyer pays on Flutterwave and uses their voucher code, the payment shows up here."
              </p>
            )}

            {/* Record a payment */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Record a payment
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                For bank transfers and payments you confirm by hand.
              </p>
              <form
                onSubmit={recordPayment}
                className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div>
                  <label
                    htmlFor="pay-date"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    Date
                  </label>
                  <input
                    id="pay-date"
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Leave empty for today.
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="pay-plan"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    Plan
                  </label>
                  <select
                    id="pay-plan"
                    value={payPlan}
                    onChange={(e) => {
                      const next = e.target.value as PaidPlan;
                      setPayPlan(next);
                      setPayAmount(String(PLAN_PRICES[next]));
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  >
                    <option value="single">Single check — $10</option>
                    <option value="pack">5-check pack — $39</option>
                    <option value="broker">Broker plan — $49</option>
                    <option value="broker-monthly">
                      Broker monthly — $199
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="pay-amount"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    Amount (USD)
                  </label>
                  <input
                    id="pay-amount"
                    type="number"
                    min={0}
                    step={1}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pay-method"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    How they paid
                  </label>
                  <select
                    id="pay-method"
                    value={payMethod}
                    onChange={(e) =>
                      setPayMethod(e.target.value as TransactionMethod)
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  >
                    <option value="bank transfer">Bank transfer</option>
                    <option value="flutterwave">Flutterwave</option>
                    <option value="nomba">Nomba</option>
                    <option value="paystack">Paystack</option>
                    <option value="manual">Cash / other</option>
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <label
                    htmlFor="pay-note"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    Note
                  </label>
                  <input
                    id="pay-note"
                    value={payNote}
                    onChange={(e) => setPayNote(e.target.value)}
                    placeholder="e.g. Broker Amina, GTBank transfer"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <button
                    type="submit"
                    className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                  >
                    Save payment
                  </button>
                  {paySaved && (
                    <p
                      role="status"
                      className="mt-3 text-sm font-medium text-emerald-700"
                    >
                      Saved — it is in the list below and in the total
                      above.
                    </p>
                  )}
                </div>
              </form>
            </div>

            {/* Transaction history */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Payments
              </h3>
              {txList.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">
                  No payments yet. The list fills itself as you record
                  payments, or when a voucher is redeemed.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Plan</th>
                        <th className="px-4 py-3 font-semibold">
                          How they paid
                        </th>
                        <th className="px-4 py-3 font-semibold">Note</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Amount
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          <span className="sr-only">Delete</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {txList.map((t) => (
                        <tr
                          key={t.id}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="px-4 py-3 text-slate-600">
                            {formatDate(t.date)}
                          </td>
                          <td className="px-4 py-3 font-semibold text-navy-900">
                            {planName(t.plan)}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {t.method}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {t.note || "—"}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-navy-900">
                            ${t.amount.toLocaleString("en-US")}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => removeTransaction(t.id)}
                              className="text-sm font-semibold text-red-700 underline"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="mt-3 text-sm text-slate-500">
                This list shows every payment recorded in Jumcart Trade.
              </p>
            </div>

            {/* Export statement */}
            <div className="mt-6 rounded-2xl border border-gold-200 bg-gold-100/50 p-7 shadow-card">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Export the statement
              </h3>
              <p className="mt-2 leading-relaxed text-slate-700">
                One tap downloads the whole statement as a PDF — company
                details, every payment in the dates you pick, totals by plan
                and overall.
              </p>
              <div className="mt-5 flex flex-wrap items-end gap-3">
                <div>
                  <label
                    htmlFor="stmt-from"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    From
                  </label>
                  <input
                    id="stmt-from"
                    type="date"
                    value={stmtFrom}
                    onChange={(e) => setStmtFrom(e.target.value)}
                    className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  />
                </div>
                <div>
                  <label
                    htmlFor="stmt-to"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    To
                  </label>
                  <input
                    id="stmt-to"
                    type="date"
                    value={stmtTo}
                    onChange={(e) => setStmtTo(e.target.value)}
                    className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  />
                </div>
                <button
                  type="button"
                  onClick={downloadStatement}
                  disabled={stmtBusy}
                  className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:opacity-60"
                >
                  {stmtBusy ? "Making…" : "Download statement (PDF)"}
                </button>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                Leave the dates empty for all time. The file is named
                jumcart-trade-statement-YYYY-MM-DD.pdf.
              </p>
            </div>

            {/* Picked a plan, did not pay */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Picked a plan, did not pay
              </h3>
              {pendingPlan ? (
                <div className="mt-4 rounded-xl border border-gold-300 bg-gold-100/60 px-5 py-4">
                  <p className="font-bold text-navy-900">
                    {planName(pendingPlan)} — $
                    {PLAN_PRICES[pendingPlan].toLocaleString("en-US")}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    Picked but not paid for yet. The date was not recorded.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(pendingNote, () => setReminderCopied(true))
                    }
                    className="mt-3 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                  >
                    {reminderCopied
                      ? "Note copied ✓"
                      : "Copy a reminder note"}
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  Nobody has picked a plan and left without paying — right
                  now.
                </p>
              )}
              <p className="mt-3 text-sm text-slate-500">
                We do not have their name or contact — checkout never asked
                for it. This list can only count them, not reach them.
                Finish the payment setup and the next buyer can pay straight
                away.
              </p>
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
                  {usage ? `${freeLeft(usage)} of ${FREE_CHECKS}` : "—"}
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
                  When someone runs a check, it shows up here.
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
                        <td className="px-4 py-3 text-slate-500">
                          {check.hsCode || "—"}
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
                  Every pack checked so far has nothing to fix.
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

                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            copyText(followUpText(check), () =>
                              setCopiedFollowUp(check.id),
                            )
                          }
                          className="rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                        >
                          {copiedFollowUp === check.id
                            ? "Message copied ✓"
                            : "Copy follow-up message"}
                        </button>
                        <a
                          href={whatsappUrl(check)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
                        >
                          Share on WhatsApp →
                        </a>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">
                        We do not have this exporter&apos;s number saved —
                        pick them in WhatsApp after it opens.
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Why packs fail — Border Truth */}
          <section id="border-truth" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-3xl font-bold text-navy-900">
              Why packs fail
            </h2>
            <p className="mt-2 text-slate-600">
              The top reasons real packs failed, on each route — counted
              from the checks in Jumcart Trade. This is where the next
              fix, and the next sale, hides.
            </p>
            {liveList.length === 0 ? (
              <p className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-600 shadow-card">
                No failed packs yet.
              </p>
            ) : (
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {CORRIDORS.map((c) => {
                  const label = corridorLabel(c);
                  const reasons = topFailReasons(liveList, label, 3);
                  return (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card"
                    >
                      <h3 className="font-display text-xl font-bold text-navy-900">
                        {label}
                      </h3>
                      {reasons.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-600">
                          No failed packs yet.
                        </p>
                      ) : (
                        <ol className="mt-4 space-y-3">
                          {reasons.map((r, i) => (
                            <li
                              key={r.check}
                              className="flex items-baseline justify-between gap-3 text-sm"
                            >
                              <span className="font-semibold text-navy-900">
                                <span className="mr-2 font-display font-bold text-gold-700">
                                  {i + 1}.
                                </span>
                                {r.check}
                              </span>
                              <span className="shrink-0 text-slate-600">
                                {r.count} pack{r.count === 1 ? "" : "s"}
                              </span>
                            </li>
                          ))}
                        </ol>
                      )}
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

            {/* Corridor demand — most checked first */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Corridor demand
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Most checked first — this is where the love is.
              </p>
              {list.length === 0 ? (
                <p className="mt-4 text-sm text-slate-600">
                  No checks yet — the demand list builds itself as checks
                  come in.
                </p>
              ) : (
                <ul className="mt-5 space-y-4">
                  {corridorBars.map((row) => {
                    const max = Math.max(
                      1,
                      ...corridorBars.map((r) => r.count),
                    );
                    return (
                      <li key={row.label}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                          <span className="font-bold text-navy-900">
                            {row.label}
                          </span>
                          <span className="text-slate-600">
                            {row.count} check{row.count === 1 ? "" : "s"}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gold-500"
                            style={{
                              width: `${Math.max(
                                row.count > 0 ? 4 : 0,
                                (row.count / max) * 100,
                              )}%`,
                            }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-4 text-sm text-slate-600">
                Want a route that is not here?{" "}
                <Link
                  href="/request-corridor"
                  className="font-semibold text-gold-700 underline"
                >
                  See corridor asks →
                </Link>
              </p>
            </div>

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

          {/* Top brokers */}
          <section id="brokers" className="mt-10 scroll-mt-24">
            <h2 className="font-display text-3xl font-bold text-navy-900">
              Top brokers
            </h2>
            <p className="mt-2 text-slate-600">
              Who is doing the most work. Real counts only — no names are
              ever made up.
            </p>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Your broker
                </h3>
                {brokerProfile &&
                (brokerProfile.name || brokerProfile.company) ? (
                  <>
                    <p className="mt-3 text-lg font-bold text-navy-900">
                      {brokerProfile.name || brokerProfile.company}
                    </p>
                    {brokerProfile.company && brokerProfile.name && (
                      <p className="text-sm text-slate-600">
                        {brokerProfile.company}
                      </p>
                    )}
                    <p className="mt-2 text-sm text-slate-600">
                      {list.length} check{list.length === 1 ? "" : "s"} run
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    No broker profile saved yet. The broker saves one on
                    their dashboard — name, company and phone — and it shows
                    up here.
                  </p>
                )}
                <p className="mt-3 text-sm font-bold text-navy-900">
                  Trust score:{" "}
                  {brokerScore.percent === null
                    ? "—"
                    : `${brokerScore.percent}%`}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {brokerScore.percent === null
                    ? "No score yet — no packs checked yet."
                    : `${brokerScore.passed} of ${brokerScore.total} pack${brokerScore.total === 1 ? "" : "s"} with nothing to fix`}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Top exporters
                </h3>
                {topExporters.length === 0 ? (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    No exporters yet. When a check names an exporter, the
                    busiest ones show up here, most checks first.
                  </p>
                ) : (
                  <ol className="mt-4 space-y-3">
                    {topExporters.map((e, i) => (
                      <li
                        key={e.name}
                        className="flex items-baseline justify-between gap-3 text-sm"
                      >
                        <span className="font-semibold text-navy-900">
                          <span className="mr-2 font-display font-bold text-gold-700">
                            {i + 1}.
                          </span>
                          {e.name}
                        </span>
                        <span className="shrink-0 text-slate-600">
                          {e.count} check{e.count === 1 ? "" : "s"}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              Money per broker is not shown — payments do not carry a broker
              name yet. That comes with accounts.
            </p>
          </section>

          {/* Proof wall */}
          <section
            id="proof"
            className="mt-10 scroll-mt-24 rounded-2xl bg-navy-900 p-7 text-white shadow-card sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold">Proof wall</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate-300">
              Real numbers from real checks — the proof you can show any
              broker.
            </p>
            {liveList.length === 0 ? (
              <p className="mt-6 rounded-xl bg-navy-800 px-5 py-4 text-slate-300">
                No packs have passed yet — run the first check and the proof
                builds itself.
              </p>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-navy-800 p-5">
                  <p className="font-display text-4xl font-bold text-gold-400">
                    {packsPassed}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-300">
                    Packs with nothing to fix
                  </p>
                </div>
                <div className="rounded-xl bg-navy-800 p-5">
                  <p className="font-display text-4xl font-bold text-gold-400">
                    {corridorsServed}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-300">
                    Corridors served
                  </p>
                </div>
                <div className="rounded-xl bg-navy-800 p-5">
                  <p className="font-display text-4xl font-bold text-gold-400">
                    {liveChecksRun}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-300">
                    Checks run
                  </p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() =>
                copyText(`${SITE_URL}/proof`, () => setProofCopied(true))
              }
              className="mt-6 rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
            >
              {proofCopied ? "Proof link copied ✓" : "Copy proof link"}
            </button>
            <p className="mt-3 text-sm text-slate-400">
              Counts come from the checks in Jumcart Trade.
            </p>
          </section>

          {/* Proof for YC — the numbers YC will ask for */}
          <section className="mt-6">
            <YcProofCard
              brokerPayments={brokerPayments}
              packsPassed={packsPassed}
              moneyTotal={moneyTotal}
              checksRun={liveChecksRun}
            />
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
                Generate a single-use code for a paid plan after confirming
                payment. When you enter the buyer&apos;s email below, the
                voucher is locked to their account and appears automatically in
                their <strong>My vouchers</strong> tab.
              </p>
              <AdminImage
                src={ADMIN_IMAGES.broker}
                alt="A friendly broker at a desk with a laptop"
                className="hidden h-28 w-40 shrink-0 rounded-xl object-cover sm:block"
              />
            </div>
            <div className="mt-4 rounded-xl border border-gold-300 bg-gold-100/60 px-4 py-3 text-sm text-navy-900">
              <strong>Admin reminder:</strong> Always copy and paste the{" "}
              <strong>exact email address from the Flutterwave payment</strong>{" "}
              into <em>Buyer email</em> below so the voucher is automatically tied
              to that user&apos;s account.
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
              <div>
                <label
                  htmlFor="voucher-email"
                  className="block text-sm font-semibold text-navy-900"
                >
                  Buyer email (optional — locks voucher to this email)
                </label>
                <input
                  id="voucher-email"
                  type="email"
                  value={voucherEmail}
                  onChange={(e) => setVoucherEmail(e.target.value)}
                  placeholder="buyer@company.com"
                  className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                />
              </div>
              <button
                type="button"
                onClick={generateVoucher}
                disabled={voucherBusy}
                className="rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60"
              >
                {voucherBusy ? "Making…" : "Generate single-use code"}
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
            {vouchersList.length > 0 && (
              <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 font-semibold uppercase text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5">Prefix</th>
                      <th className="px-4 py-2.5">Plan</th>
                      <th className="px-4 py-2.5">Checks</th>
                      <th className="px-4 py-2.5">Buyer lock</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {vouchersList.map((v) => (
                      <tr key={v.id}>
                        <td className="px-4 py-2.5 font-mono font-bold text-navy-900">
                          {v.codePrefix}…
                        </td>
                        <td className="px-4 py-2.5">{v.plan}</td>
                        <td className="px-4 py-2.5">
                          {v.checksTotal === 0 ? "Unlimited" : v.checksTotal}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">
                          {v.buyerEmail ?? "Any signed-in user"}
                        </td>
                        <td className="px-4 py-2.5">
                          {v.redeemedAt ? (
                            <span className="font-semibold text-emerald-700">
                              Redeemed by {v.redeemedBy}
                            </span>
                          ) : (
                            <span className="font-semibold text-amber-700">
                              Unused
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* API keys */}
          <section
            id="api-keys"
            className="mt-10 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold text-navy-900">
              API keys
            </h2>
            <p className="mt-2 leading-relaxed text-slate-600">
              An API key is your plan code. Send it to a broker who paid,
              and they can run checks from their own system — no website
              form needed. One key per plan, and anyone with the key can
              use it. The free key gives 5 checks in total, shared by
              everyone who has it.
            </p>

            {apiKeysError ? (
              <div className="mt-5 rounded-xl border border-gold-300 bg-gold-100/60 px-5 py-4">
                <p className="text-sm font-bold text-navy-900">
                  One setup step is missing.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {apiKeysError} In Vercel, add VOUCHER_SECRET as a Secret
                  and redeploy — then keys work here.
                </p>
              </div>
            ) : apiKeys === null ? (
              <p className="mt-5 text-sm text-slate-500">
                Loading keys…
              </p>
            ) : (
              <>
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4">
                  <p className="text-sm font-bold text-navy-900">
                    API keys are ready.
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    Copy a key and send it to the broker who paid for that
                    plan. The docs at /docs show them how to use it.
                  </p>
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {apiKeys.map((k) => (
                    <div
                      key={k.plan}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <p className="font-bold text-navy-900">{k.label}</p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {k.limitLine}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <span className="font-mono text-lg font-bold tracking-wider text-navy-900">
                          {k.key}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(k.key, () => setApiKeyCopied(k.plan))
                          }
                          className="rounded-full bg-navy-900 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                        >
                          {apiKeyCopied === k.plan ? "Copied ✓" : "Copy key"}
                        </button>
                      </div>
                      <p className="mt-3 text-sm text-slate-600">
                        {k.used === null
                          ? "Usage counting is loading from Supabase."
                          : k.limit !== null
                            ? `Used ${k.used} of ${k.limit} checks.`
                            : k.monthlyDays !== null
                              ? `Used ${k.used} checks so far.` +
                                (k.firstSeen
                                  ? ` Pass started ${new Date(
                                      k.firstSeen,
                                    ).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "long",
                                      year: "numeric",
                                    })}.`
                                  : "")
                              : `Used ${k.used} checks so far.`}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
            <p className="mt-5 text-sm leading-relaxed text-slate-500">
              Changing VOUCHER_SECRET in Vercel changes every key at once.
            </p>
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
              user&apos;s Notifications tab.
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
            Shows activity in Jumcart Trade.
          </p>
        </div>
      </div>
    </div>
  );
}
