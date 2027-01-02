"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import {
  clearSavedChecks,
  isSavedCheck,
  loadSavedChecks,
  SAVED_CHECKS_KEY,
  type SavedCheck,
} from "@/lib/saved-checks";
import { clearGuestCheckIds, loadGuestCheckIds } from "@/lib/guest-checks";
import {
  BROKER_PRICE,
  FREE_CHECKS,
  PACK_PRICE,
  canCheck,
  checksLeft,
  checksUsed,
  freeLeft,
  isUnlimited,
  loadUsage,
  mirrorUsage,
  planLabel,
  planSummary,
  takeJustSubscribed,
  USAGE_KEY,
  type Plan,
  type Usage,
} from "@/lib/usage";
import {
  ANNOUNCEMENT_EVENT,
  ANNOUNCEMENT_HISTORY_KEY,
  ANNOUNCEMENT_KEY,
  loadAnnouncements,
  loadAnnouncementsReadAt,
  markAnnouncementsRead,
  type Announcement,
} from "@/lib/announcement";
import SubscribePanel from "@/components/SubscribePanel";
import ApiKeyCard from "@/components/ApiKeyCard";
import ReferralCard from "@/components/ReferralCard";
import InboxCard from "@/components/InboxCard";
import VoucherRedeem from "@/components/VoucherRedeem";
import BrokerProfile from "@/components/BrokerProfile";
import { VerdictDonut } from "@/components/admin/AdminCharts";
import { buildMyDataPdf, myDataPdfFilename } from "@/lib/my-data-pdf";
import {
  buildCheckReportPdf,
  checkReportPdfFilename,
} from "@/lib/check-report-pdf";
import {
  buildFixedPapersPdf,
  fixedPapersDataFromSaved,
  fixedPapersPdfFilename,
} from "@/lib/fixed-papers-pdf";
import {
  loadLiveChecks,
  loadLocalLiveChecks,
  toLiveCheck,
  topFailReasons,
  trustScore,
  type LiveCheck,
} from "@/lib/live-data";
import { stuckCostUsd, stuckDaysSince, stuckText } from "@/lib/stuck-clock";
import { requestShareLink, whatsappReportUrl } from "@/lib/share";
import SharedLinksCard from "@/components/SharedLinksCard";
import MyBrokerCard from "@/components/MyBrokerCard";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";
import { DASHBOARD_IMAGES } from "@/lib/dashboard-images";
import PapersChecklist from "@/components/PapersChecklist";
import MorningBrief from "@/components/MorningBrief";
import ChasePacks from "@/components/ChasePacks";

type Tab = "overview" | "checks" | "vouchers" | "notifications" | "data";
type CheckFilter = "all" | "passed" | "look" | "fix";

interface UserVoucherItem {
  id: string;
  code: string | null;
  codePrefix: string;
  plan: Plan;
  checksTotal: number;
  status: "active" | "redeemed" | "expired";
  redeemedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "checks", label: "My checks" },
  { id: "vouchers", label: "My vouchers" },
  { id: "notifications", label: "Notifications" },
  { id: "data", label: "My data" },
];

const FILTERS: { id: CheckFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "passed", label: "Passed" },
  { id: "look", label: "Needs a look" },
  { id: "fix", label: "Needs a fix" },
];

function resultBadge(result: "pass" | "flag" | "fix"): {
  label: string;
  className: string;
} {
  if (result === "pass")
    return {
      label: "Pass",
      className:
        "border border-emerald-200 bg-emerald-100 text-emerald-800",
    };
  if (result === "flag")
    return {
      label: "Needs a look",
      className: "border border-gold-300 bg-gold-100 text-gold-700",
    };
  return {
    label: "Needs a fix",
    className: "border border-red-200 bg-red-100 text-red-800",
  };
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

// A picture that fails to load (for example, before its Dropbox link
// is public) hides itself instead of showing a broken image.
function DashImage({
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

// Launch day — Tuesday 15 December 2026. Counts real days left
// from today, in whole local days. Never a made-up number.
function daysToLaunch(): number {
  const today = new Date();
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const launch = new Date(2026, 11, 15); // months are 0-based: 11 is December
  return Math.round(
    (launch.getTime() - startOfToday.getTime()) / 86400000,
  );
}

export default function DashboardPage() {
  const [checks, setChecks] = useState<SavedCheck[] | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [justSubscribed, setJustSubscribed] = useState<Plan | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [dataDeleted, setDataDeleted] = useState(false);
  // Which saved check is open, showing its full findings. One at a time.
  const [openCheckId, setOpenCheckId] = useState<string | null>(null);
  // "Take my checks with me" — export/import.
  const [copiedChecks, setCopiedChecks] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [importNote, setImportNote] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  // Tabs.
  const [tab, setTab] = useState<Tab>("overview");
  const [filter, setFilter] = useState<CheckFilter>("all");
  // Notifications — messages the admin sends.
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [readAt, setReadAt] = useState<string | null>(null);
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);
  // "Share your certificate" was just tapped.
  const [certLinkCopied, setCertLinkCopied] = useState(false);
  // Live checks — the shared table when it is there, this device's
  // checks otherwise. Used for Border Truth and the proof counts.
  const [liveChecks, setLiveChecks] = useState<LiveCheck[] | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [vouchers, setVouchers] = useState<UserVoucherItem[]>([]);
  const [vouchersLoading, setVouchersLoading] = useState(false);
  const [voucherMsg, setVoucherMsg] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const [redeemingVoucherId, setRedeemingVoucherId] = useState<string | null>(null);
  const [copiedVoucherId, setCopiedVoucherId] = useState<string | null>(null);

  function refreshVouchers() {
    setVouchersLoading(true);
    fetch("/api/me/vouchers", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { vouchers: [] }))
      .then((d) => {
        if (Array.isArray(d.vouchers)) setVouchers(d.vouchers);
      })
      .catch(() => {})
      .finally(() => setVouchersLoading(false));
  }

  function refreshAnnouncements() {
    setAnnouncements(loadAnnouncements());
    setReadAt(loadAnnouncementsReadAt());
  }

  useEffect(() => {
    const localChecks = loadSavedChecks();
    setChecks(localChecks);
    setUsage(loadUsage());
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then(async (d) => {
        if (d.usage) setUsage(mirrorUsage(d.usage));
        setIsAdmin(d.role === "admin");
        if (d.signedIn) {
          refreshVouchers();
        }
        if (d.signedIn && Array.isArray(d.checks)) {
          const guestIds = loadGuestCheckIds();
          if (guestIds.length > 0) {
            try {
              const claimRes = await fetch("/api/me/claim-checks", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ checkIds: guestIds }),
              });
              if (claimRes.ok) {
                clearGuestCheckIds();
                const refreshed = await fetch("/api/me", { cache: "no-store" }).then((x) => x.json());
                if (refreshed.usage) setUsage(mirrorUsage(refreshed.usage));
                if (Array.isArray(refreshed.checks)) {
                  const list = (refreshed.checks as unknown[]).filter(isSavedCheck);
                  list.sort((a, b) => b.date.localeCompare(a.date));
                  setChecks(list);
                  return;
                }
              }
            } catch {
              // Fall back to existing server checks
            }
          }
          const serverChecks = (d.checks as unknown[]).filter(isSavedCheck);
          serverChecks.sort((a, b) => b.date.localeCompare(a.date));
          setChecks(serverChecks);
        }
      })
      .catch(() => {});
    // Shown once, after the user picks a plan — then cleared.
    setJustSubscribed(takeJustSubscribed());
    refreshAnnouncements();
    loadLiveChecks()
      .then((r) => setLiveChecks(r.checks))
      .catch(() => setLiveChecks(loadLocalLiveChecks()));
    // Deep link: /dashboard#notifications opens the Notifications tab.
    const hash = window.location.hash.replace("#", "");
    if (
      hash === "overview" ||
      hash === "checks" ||
      hash === "vouchers" ||
      hash === "notifications" ||
      hash === "data"
    ) {
      setTab(hash);
    }
    function onStorage(e: StorageEvent) {
      if (
        e.key === ANNOUNCEMENT_KEY ||
        e.key === ANNOUNCEMENT_HISTORY_KEY
      ) {
        refreshAnnouncements();
      }
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener(ANNOUNCEMENT_EVENT, refreshAnnouncements);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(ANNOUNCEMENT_EVENT, refreshAnnouncements);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Opening the Notifications tab marks everything read — after a
  // short pause, so the user still sees which messages were new.
  useEffect(() => {
    if (tab !== "notifications" || announcements.length === 0) return;
    const timer = window.setTimeout(() => {
      const newest = announcements[0].at;
      markAnnouncementsRead(newest);
      setReadAt(newest);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [tab, announcements]);

  function selectTab(next: Tab) {
    setTab(next);
    try {
      window.history.replaceState(null, "", `#${next}`);
    } catch {
      // A hash that will not set must never break the page.
    }
  }

  function isUnread(a: Announcement): boolean {
    return !readAt || a.at > readAt;
  }
  const unreadCount = announcements.filter(isUnread).length;

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearSavedChecks();
    setChecks([]);
    setOpenCheckId(null);
    setConfirmClear(false);
  }

  function handleDownload() {
    const doc = buildMyDataPdf({ usage, checks: checks ?? [] });
    doc.save(myDataPdfFilename());
  }

  function handleDownloadReport(check: SavedCheck) {
    const doc = buildCheckReportPdf(check);
    doc.save(checkReportPdfFilename(check));
  }

  function handleDeleteAll() {
    if (!confirmDeleteAll) {
      setConfirmDeleteAll(true);
      return;
    }
    try {
      window.localStorage.removeItem(USAGE_KEY);
      window.localStorage.removeItem(SAVED_CHECKS_KEY);
    } catch {
      // Clearing local data must never break the page.
    }
    setChecks([]);
    setUsage(loadUsage());
    setJustSubscribed(null);
    setOpenCheckId(null);
    setConfirmDeleteAll(false);
    setDataDeleted(true);
  }

  function handleSubscribed(_plan: Plan) {
    setUsage(loadUsage());
    setJustSubscribed(takeJustSubscribed());
  }

  async function copyText(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to the old way.
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async function handleCopyShare(check: SavedCheck) {
    const res = await requestShareLink(check);
    if (res.requiresAuth) {
      window.location.href = "/signin?next=/dashboard";
      return;
    }
    if (!res.ok || !res.shareUrl) return;
    const ok = await copyText(res.shareUrl);
    if (ok) {
      setCopiedShareId(check.id);
      window.setTimeout(() => setCopiedShareId(null), 2000);
    }
  }

  // "Share your certificate" — copies a private link to the full report
  // behind the certificate, so a buyer or broker can open it.
  async function handleCopyCertLink(check: SavedCheck) {
    const res = await requestShareLink(check);
    if (res.requiresAuth) {
      window.location.href = "/signin?next=/dashboard";
      return;
    }
    if (!res.ok || !res.shareUrl) return;
    const ok = await copyText(res.shareUrl);
    if (ok) {
      setCertLinkCopied(true);
      window.setTimeout(() => setCertLinkCopied(false), 3000);
    }
  }

  // "Take my checks with me" — all in the browser, no server.
  // The checks file is plain JSON: an array of saved checks.
  function checksJson(): string {
    return JSON.stringify(checks ?? [], null, 2);
  }

  function handleExportDownload() {
    if (!checks || checks.length === 0) return;
    try {
      const blob = new Blob([checksJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "jumcart-trade-my-checks.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // A download that fails must never break the dashboard.
    }
  }

  async function handleExportCopy() {
    if (!checks || checks.length === 0) return;
    const ok = await copyText(checksJson());
    if (ok) {
      setCopiedChecks(true);
      window.setTimeout(() => setCopiedChecks(false), 2000);
    } else {
      setImportNote({
        kind: "error",
        text: "Copy did not work in this browser — use Download my checks instead.",
      });
    }
  }

  // Merge valid checks into this device's list. Returns how many were
  // added, or -1 when the browser would not save them.
  function mergeChecks(incoming: SavedCheck[]): number {
    const existing = checks ?? loadSavedChecks();
    const existingIds = new Set(existing.map((c) => c.id));
    const fresh = incoming.filter((c) => !existingIds.has(c.id));
    if (fresh.length === 0) return 0;
    const merged = [...fresh, ...existing]
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
      .slice(0, 20);
    try {
      window.localStorage.setItem(SAVED_CHECKS_KEY, JSON.stringify(merged));
    } catch {
      return -1;
    }
    setChecks(merged);
    return fresh.length;
  }

  function handleImportText(text: string) {
    const notChecks =
      "That file does not look like Jumcart checks — nothing was added.";
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      setImportNote({ kind: "error", text: notChecks });
      return;
    }
    if (!Array.isArray(parsed)) {
      setImportNote({ kind: "error", text: notChecks });
      return;
    }
    const valid = parsed.filter(isSavedCheck);
    if (valid.length === 0) {
      setImportNote({ kind: "error", text: notChecks });
      return;
    }
    const added = mergeChecks(valid);
    if (added < 0) {
      setImportNote({
        kind: "error",
        text: "Could not save — your browser storage is full or blocked.",
      });
    } else if (added === 0) {
      setImportNote({
        kind: "ok",
      text: "Nothing new to add — those checks are already here.",
      });
    } else {
      setImportNote({
        kind: "ok",
        text: `Added ${added} check${added === 1 ? "" : "s"}.`,
      });
    }
    setPasteText("");
  }

  async function handleFilePick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Let the user pick the same file again after an import.
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      handleImportText(text);
    } catch {
      setImportNote({
        kind: "error",
        text: "That file does not look like Jumcart checks — nothing was added.",
      });
    }
  }

  const list = checks ?? [];
  const latest = list[0] ?? null;
  const left = usage ? checksLeft(usage) : null;
  const used = usage ? checksUsed(usage) : 0;
  const isBroker = usage ? isUnlimited(usage) : false;
  // Progress bar: checks left out of a 5-check pool (a pack tops it up).
  const barPercent =
    usage === null
      ? 0
      : isBroker
        ? 100
        : Math.min(100, Math.round(((left ?? 0) / FREE_CHECKS) * 100));
  const lowChecks = usage !== null && !isBroker && (left ?? 0) <= 1;

  // Overview numbers — from the user's own checks on this device.
  // "Passed" means one thing everywhere on the site: fixCount === 0,
  // nothing needs a fix. Items that need a look do not count against
  // a pack — they are for the broker to review.
  const passedChecks = list.filter((c) => c.fixCount === 0);
  const lookChecks = list.filter(
    (c) => c.flagCount > 0 && c.fixCount === 0,
  );
  const fixChecks = list.filter((c) => c.fixCount > 0);
  const passTotal = list.reduce((n, c) => n + c.passCount, 0);
  const flagTotal = list.reduce((n, c) => n + c.flagCount, 0);
  const fixTotal = list.reduce((n, c) => n + c.fixCount, 0);

  const filteredChecks =
    filter === "passed"
      ? passedChecks
      : filter === "look"
        ? lookChecks
        : filter === "fix"
          ? fixChecks
          : list;
  const filterCounts: Record<CheckFilter, number> = {
    all: list.length,
    passed: passedChecks.length,
    look: lookChecks.length,
    fix: fixChecks.length,
  };

  // Trust score — from the user's own checks only. A score belongs
  // to one broker, and the shared table does not carry a broker name
  // yet, so the score is always your own checks.
  const myScore = trustScore(list.map(toLiveCheck));
  // Border Truth — why packs fail on the latest check's route,
  // counted from real checks (shared table when it is there).
  const liveList = liveChecks ?? list.map(toLiveCheck);
  const failReasons = latest
    ? topFailReasons(liveList, latest.corridor, 3)
    : [];

  // Stuck at the border — total stuck days across the user's own
  // checks, and what they burn at $125 a day. Only dates the user
  // typed are ever used — a pack with no stuck date shows nothing.
  const stuckList = list.filter(
    (c) => stuckDaysSince(c.stuckSince) !== null,
  );
  const stuckDaysTotal = stuckList.reduce(
    (n, c) => n + (stuckDaysSince(c.stuckSince) ?? 0),
    0,
  );
  const stuckCostTotal = stuckCostUsd(stuckDaysTotal);

  // Your corridors — checks run and packs with nothing to fix, per
  // route, from the user's own checks on this device. "Passed"
  // means one thing everywhere: fixCount === 0.
  const corridorRows = CORRIDORS.map((c) => {
    const label = corridorLabel(c);
    const rows = list.filter((x) => x.corridor === label);
    return {
      id: c.id,
      label,
      checks: rows.length,
      passed: rows.filter((x) => x.fixCount === 0).length,
      image: DASHBOARD_IMAGES[`corridor-${c.id}`] ?? "",
    };
  });

  // The latest check stores the corridor as a label ("Nigeria →
  // Ghana"), not an id — match it back to the corridor for the
  // papers list.
  const latestCorridorId = latest
    ? (CORRIDORS.find((c) => corridorLabel(c) === latest.corridor)?.id ??
      "ng-gh")
    : "ng-gh";

  const daysLeft = daysToLaunch();

  function handleDownloadFixedPapers(check: SavedCheck) {
    const data = fixedPapersDataFromSaved(check);
    const doc = buildFixedPapersPdf(data);
    doc.save(fixedPapersPdfFilename(data));
  }

  const kpis = [
    {
      label: "Checks run",
      value: String(list.length),
      sub: "All your checks",
      alert: false,
    },
    {
      label: "Packs that passed",
      value: String(passedChecks.length),
      sub:
        passedChecks.length === 0
          ? "No packs passed yet"
          : "Ready for your broker",
      alert: false,
    },
    {
      label: "Packs that need a fix",
      value: String(fixChecks.length),
      sub:
        fixChecks.length === 0
          ? "Nothing needs a fix"
          : "Fix them on the check page",
      alert: fixChecks.length > 0,
    },
    {
      label: "Free checks left",
      value: isBroker ? "Unlimited" : usage ? `${freeLeft(usage)} of ${FREE_CHECKS}` : "—",
      sub: isBroker
        ? "Your plan has no limit"
        : usage
          ? `${usage.freeUsed} free used`
          : "—",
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

  const activeVoucherCount = vouchers.filter((v) => v.status === "active").length;

  function tabBadge(t: Tab) {
    if (t === "vouchers" && activeVoucherCount > 0) {
      return (
        <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-400 px-1.5 text-xs font-bold text-navy-950">
          {activeVoucherCount}
        </span>
      );
    }
    if (t !== "notifications" || unreadCount === 0) return null;
    return (
      <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1.5 text-xs font-bold text-navy-950">
        {unreadCount}
      </span>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:py-10">
        {/* Sidebar — desktop */}
        <aside className="sticky top-24 hidden h-fit w-60 shrink-0 lg:block">
          <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-card">
            <p className="font-display text-xl font-bold">Jumcart Trade</p>
            <p className="mt-1 text-sm font-semibold text-gold-400">
              Your dashboard
            </p>
            <nav className="mt-6 space-y-1">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  aria-current={tab === item.id ? "page" : undefined}
                  className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                    tab === item.id
                      ? "bg-gold-500 text-navy-950"
                      : "text-slate-200 hover:bg-navy-800 hover:text-white"
                  }`}
                >
                  {item.label}
                  {tabBadge(item.id)}
                </button>
              ))}
            </nav>
            {isAdmin && (
              <Link
                href="/admin"
                className="mt-6 block rounded-full bg-gold-500 px-5 py-3 text-center text-sm font-bold text-navy-950 transition hover:bg-gold-400"
              >
                Open admin dashboard →
              </Link>
            )}
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Your checks are saved.
            </p>
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0 flex-1">
          {/* Mobile nav — tabs */}
          <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                aria-current={tab === item.id ? "page" : undefined}
                className={`flex shrink-0 items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${
                  tab === item.id
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-slate-300 bg-white text-navy-900"
                }`}
              >
                {item.label}
                {tabBadge(item.id)}
              </button>
            ))}
          </nav>

          {/* Header */}
          <div className="gold-rule" />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <h1 className="font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
              Your dashboard
            </h1>
            {usage && (
              <span className="rounded-full border border-gold-300 bg-gold-100/60 px-4 py-1.5 text-sm font-bold text-navy-900">
                {planLabel(usage.plan)}
              </span>
            )}
            <a
              href="/api/auth/signout"
              className="ml-auto text-sm font-semibold text-slate-500 underline transition hover:text-navy-900"
            >
              Log out
            </a>
          </div>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Your plan, your checks, and your messages — in one place.
          </p>

          {justSubscribed && (
            <div
              role="status"
              className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-card"
            >
              {usage?.pendingPlan === justSubscribed ? (
                <>
                  <p className="text-lg font-bold text-emerald-900">
                    Your {planSummary(justSubscribed)} is saved.
                  </p>
                  <p className="mt-2 leading-relaxed text-emerald-800">
                    Complete payment to activate your checks. If you already
                    paid,{" "}
                    <Link
                      href="/contact"
                      className="font-semibold text-gold-700 underline"
                    >
                      contact us
                    </Link>{" "}
                    and we will switch it on for you.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-lg font-bold text-emerald-900">
                    You are on the {planSummary(justSubscribed)}.
                  </p>
                  <p className="mt-2 leading-relaxed text-emerald-800">
                    Your checks are ready to use.
                  </p>
                </>
              )}
            </div>
          )}

          {/* ============ OVERVIEW TAB ============ */}
          {tab === "overview" && (
            <>
              {/* Your morning brief — stuck packs, packs that need a
                  fix, packs that passed, checks left. First thing on
                  the dashboard, every morning. */}
              <MorningBrief checks={checks} usage={usage} />

              {/* Chase this pack — packs stuck 3 days or more, with
                  the WhatsApp message that chases them. Shows nothing
                  when no pack is stuck that long. */}
              <ChasePacks checks={checks} />

              {/* Dashboard banner — broker and exporter shaking hands
                  over checked papers at the port. */}
              <DashImage
                src={DASHBOARD_IMAGES.banner}
                alt="A broker and an exporter shaking hands over checked papers at a port"
                className="mt-10 h-52 w-full rounded-2xl object-cover shadow-card sm:h-64"
              />

              {/* One big button — run a new check */}
              <Link
                href="/check"
                className="mt-8 block rounded-2xl bg-gold-500 px-8 py-5 text-center font-display text-2xl font-bold text-navy-950 shadow-card transition hover:bg-gold-400"
              >
                Run a new check →
              </Link>

              {/* KPI cards */}
              <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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

              {/* Plan card */}
              {usage === null ? (
                <p className="mt-10 text-slate-500">Loading your plan…</p>
              ) : (
                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                  {usage.pendingPlan && (
                    <div className="mb-6 rounded-xl border border-gold-300 bg-gold-100/60 px-5 py-4">
                      <p className="font-bold text-navy-900">
                        Payment pending — {planSummary(usage.pendingPlan)}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        Complete payment to activate your checks. If you
                        already paid,{" "}
                        <Link
                          href="/contact"
                          className="font-semibold text-gold-700 underline"
                        >
                          contact us
                        </Link>{" "}
                        and we will switch it on for you.
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="font-display text-2xl font-bold text-navy-900">
                      {planLabel(usage.plan)}
                    </h2>
                    <p className="text-lg font-bold text-navy-900">
                      {isBroker
                        ? "Unlimited checks"
                        : `${left} check${left === 1 ? "" : "s"} left`}
                    </p>
                  </div>

                  {!isBroker && (
                    <>
                      <div
                        className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-valuenow={left ?? 0}
                        aria-valuemin={0}
                        aria-valuemax={FREE_CHECKS}
                        aria-label="Checks left"
                      >
                        <div
                          className="h-full rounded-full bg-gold-500 transition-all"
                          style={{ width: `${barPercent}%` }}
                        />
                      </div>
                      <p className="mt-3 text-sm text-slate-600">
                        {used} check{used === 1 ? "" : "s"} used
                        {usage.plan === "free"
                          ? ` · ${freeLeft(usage)} of your ${FREE_CHECKS} free checks left`
                          : ` · ${usage.paidChecks} paid check${usage.paidChecks === 1 ? "" : "s"} left in your pack`}
                        .
                      </p>
                    </>
                  )}
                  {isBroker && (
                    <p className="mt-3 text-sm text-slate-600">
                      {usage.plan === "broker-monthly" && usage.monthlyPassEnds
                        ? `Unlimited checks, on every corridor, until ${new Date(
                            usage.monthlyPassEnds,
                          ).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}. Buy the pass again to renew.`
                        : `Unlimited checks, on every corridor. You pay $${BROKER_PRICE} per cleared shipment — only when a shipment clears.`}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap gap-4">
                    {canCheck(usage) ? (
                      <Link
                        href="/check"
                        className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                      >
                        Run a check →
                      </Link>
                    ) : (
                      <Link
                        href="/check"
                        className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                      >
                        Get checks to run another →
                      </Link>
                    )}
                    {usage.plan === "free" && (
                      <a
                        href="#subscribe"
                        className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
                      >
                        Get 5 more checks — ${PACK_PRICE}
                      </a>
                    )}
                    {usage.plan !== "broker" && (
                      <a
                        href="#subscribe"
                        className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
                      >
                        Broker plan — ${BROKER_PRICE} per cleared shipment
                      </a>
                    )}
                  </div>
                </section>
              )}

              {/* Latest check */}
              <section className="mt-8 rounded-2xl bg-navy-900 p-7 text-white shadow-card sm:p-8">
                <h2 className="font-display text-2xl font-bold">
                  Your latest check
                </h2>
                {checks === null ? (
                  <p className="mt-3 text-slate-300">Loading…</p>
                ) : latest ? (
                  <>
                    <p className="mt-2 max-w-2xl leading-relaxed text-slate-300">
                      {latest.goods || "Untitled shipment"} · {latest.corridor}{" "}
                      · {formatDate(latest.date)}
                    </p>
                    <p className="mt-3 text-lg font-bold">{latest.verdict}</p>
                    <p className="mt-1 text-sm text-slate-300">
                      {latest.passCount} pass · {latest.flagCount} need a look ·{" "}
                      {latest.fixCount} need a fix
                    </p>
                    {latest.stuckSince &&
                      stuckDaysSince(latest.stuckSince) !== null && (
                        <p className="mt-2 text-sm font-bold text-red-300">
                          {stuckText(
                            stuckDaysSince(latest.stuckSince) ?? 0,
                          )}
                        </p>
                      )}
                    <div className="mt-6 flex flex-wrap gap-4">
                      <button
                        type="button"
                        onClick={() => handleCopyShare(latest)}
                        className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                      >
                        {copiedShareId === latest.id
                          ? "Private share link copied ✓"
                          : "Create & copy share link"}
                      </button>
                      <Link
                        href="/check"
                        className="rounded-full border border-slate-500 px-7 py-3.5 font-semibold text-white transition hover:border-gold-400"
                      >
                        Open in checker →
                      </Link>
                    </div>
                    <p className="mt-4 text-sm text-slate-400">
                      Fixes are applied on the check page — open it in the
                      checker and tap “Use the fix”.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-2 max-w-2xl leading-relaxed text-slate-300">
                      No checks yet. Your first {FREE_CHECKS} checks are free
                      and take about two minutes each.
                    </p>
                    <div className="mt-6">
                      <Link
                        href="/check"
                        className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                      >
                        Run your first check →
                      </Link>
                    </div>
                  </>
                )}
              </section>

              <SharedLinksCard refreshKey={copiedShareId ? 1 : 0} />

              {/* Share your certificate — only when the latest pack passed */}
              {latest && latest.fixCount === 0 && (
                <section className="mt-8 rounded-2xl border border-gold-300 bg-gold-100/60 p-7 shadow-card sm:p-8">
                  <h2 className="font-display text-xl font-bold text-navy-900">
                    Your pack passed — share your trust report
                  </h2>
                  <p className="mt-2 leading-relaxed text-slate-700">
                    This copies the link to the full report behind your
                    certificate, so your buyer or broker can open it and
                    check it for themselves.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyCertLink(latest)}
                    className="mt-5 rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
                  >
                    {certLinkCopied
                      ? "Trust report link copied ✓"
                      : "Copy trust report link"}
                  </button>
                </section>
              )}

              {/* Stuck at the border — only when a pack has a stuck date */}
              {stuckList.length > 0 && (
                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                  <h2 className="font-display text-xl font-bold text-navy-900">
                    Stuck at the border
                  </h2>
                  <p className="mt-2 leading-relaxed text-slate-600">
                    Your packs have sat for {stuckDaysTotal} day
                    {stuckDaysTotal === 1 ? "" : "s"} in total — about $
                    {stuckCostTotal.toLocaleString("en-US")} burning at $125
                    a day.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {stuckList.map((check) => {
                      const days = stuckDaysSince(check.stuckSince) ?? 0;
                      return (
                        <li
                          key={check.id}
                          className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
                        >
                          <span className="font-semibold text-navy-900">
                            {check.goods || "Untitled shipment"} ·{" "}
                            {check.corridor}
                          </span>
                          <span className="text-slate-600">
                            {stuckText(days)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {/* My trust score */}
              <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  My trust score
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Packs with nothing to fix, out of all the packs you
                  checked. Brokers trust a high score.
                </p>
                {myScore.percent === null ? (
                  <p className="mt-4 text-slate-600">
                    No score yet — run your first check and the score builds
                    itself.
                  </p>
                ) : (
                  <div className="mt-4 flex flex-wrap items-baseline gap-4">
                    <p className="font-display text-5xl font-bold text-navy-900">
                      {myScore.percent}%
                    </p>
                    <p className="text-slate-600">
                      {myScore.passed} of {myScore.total} pack
                      {myScore.total === 1 ? "" : "s"} with nothing to fix
                    </p>
                  </div>
                )}
              </section>

              {/* Why packs fail on your route */}
              {latest && (
                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                  <h2 className="font-display text-xl font-bold text-navy-900">
                    Why packs fail on {latest.corridor}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    The top reasons real packs failed on this route — so you
                    can check yours for them first.
                  </p>
                  {failReasons.length === 0 ? (
                    <p className="mt-4 text-slate-600">
                      No failed packs yet.
                    </p>
                  ) : (
                    <ol className="mt-4 space-y-3">
                      {failReasons.map((r, i) => (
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
                </section>
              )}

              {/* What your checks found */}
              {list.length > 0 && (
                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                  <h2 className="font-display text-xl font-bold text-navy-900">
                    What your checks found
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Every pass, flag and fix across your checks.
                  </p>
                  <div className="mt-5">
                    <VerdictDonut
                      pass={passTotal}
                      flag={flagTotal}
                      fix={fixTotal}
                    />
                  </div>
                </section>
              )}

              {/* Your corridors — your own checks, per route */}
              <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Your corridors
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Where your checks have been — your own numbers, per
                  route.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {corridorRows.map((row) => (
                    <div
                      key={row.id}
                      className="overflow-hidden rounded-2xl border border-slate-200"
                    >
                      <DashImage
                        src={row.image}
                        alt={row.label}
                        className="h-28 w-full object-cover"
                      />
                      <div className="p-5">
                        <p className="font-bold text-navy-900">
                          {row.label}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {row.checks} check{row.checks === 1 ? "" : "s"} ·{" "}
                          {row.passed} with nothing to fix
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Papers you still need — the Yes/No papers list for
                  your latest check's corridor, with a link to run a
                  new check. */}
              {latest && (
                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                  <DashImage
                    src={DASHBOARD_IMAGES.papers}
                    alt="A stack of stamped papers with a gold check mark"
                    className="h-40 w-full rounded-xl object-cover"
                  />
                  <h2 className="mt-5 font-display text-xl font-bold text-navy-900">
                    Papers you still need
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    From your latest check — {latest.goods || "your pack"}{" "}
                    · {latest.corridor}. Answer Yes or No for each paper.
                  </p>
                  <div key={latestCorridorId}>
                    <PapersChecklist corridorId={latestCorridorId} />
                  </div>
                  <p className="mt-2">
                    <Link
                      href="/check"
                      className="font-semibold text-gold-700 underline"
                    >
                      Run a new check →
                    </Link>
                  </p>
                </section>
              )}

              {/* Your next step */}
              <section className="mt-8 grid gap-4 lg:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
                  <DashImage
                    src={DASHBOARD_IMAGES.adminBanner}
                    alt="An African port at sunrise"
                    className="h-40 w-full object-cover"
                  />
                  <div className="p-7">
                    <h2 className="font-display text-xl font-bold text-navy-900">
                      Your next step
                    </h2>
                    <ol className="mt-3 space-y-2 leading-relaxed text-slate-700">
                      <li>
                        <span className="mr-2 font-display font-bold text-gold-700">
                          1.
                        </span>
                        Run a check on your pack.
                      </li>
                      <li>
                        <span className="mr-2 font-display font-bold text-gold-700">
                          2.
                        </span>
                        Share the report with your broker.
                      </li>
                      <li>
                        <span className="mr-2 font-display font-bold text-gold-700">
                          3.
                        </span>
                        Fix what needs a fix — or get the fixed papers.
                      </li>
                      <li>
                        <span className="mr-2 font-display font-bold text-gold-700">
                          4.
                        </span>
                        When nothing needs a fix, download the
                        certificate.
                      </li>
                    </ol>
                    <p className="mt-5">
                      <Link
                        href="/check"
                        className="font-semibold text-gold-700 underline"
                      >
                        Run a check →
                      </Link>
                    </p>
                  </div>
                </div>
              </section>

              {/* Quick actions */}
              <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    href: "/check",
                    label: "Run a check",
                    note: "About two minutes",
                    external: false,
                  },
                  {
                    href: "/pricing",
                    label: "See pricing",
                    note: "$10 · $39 · $49 · $199",
                    external: false,
                  },
                  {
                    href: "mailto:enquiry@jumcart.com?subject=Question%20about%20my%20shipment",
                    label: "Ask a broker",
                    note: "enquiry@jumcart.com",
                    external: true,
                  },
                  {
                    href: "/corridors",
                    label: "Browse corridors",
                    note: "5 corridors",
                    external: false,
                  },
                ].map((action) =>
                  action.external ? (
                    <a
                      key={action.href + action.label}
                      href={action.href}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:border-gold-500 hover:shadow-lift"
                    >
                      <p className="font-bold text-navy-900">
                        {action.label} →
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {action.note}
                      </p>
                    </a>
                  ) : (
                    <Link
                      key={action.href + action.label}
                      href={action.href}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:border-gold-500 hover:shadow-lift"
                    >
                      <p className="font-bold text-navy-900">
                        {action.label} →
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {action.note}
                      </p>
                    </Link>
                  ),
                )}
              </section>

              {/* Subscribe / upgrade card */}
              {usage !== null && (
                <section id="subscribe" className="mt-8 scroll-mt-24">
                  <ApiKeyCard />
                  <ReferralCard />
                  <InboxCard />
                  <SubscribePanel
                    heading={
                      lowChecks && usage.plan !== "free"
                        ? "Running low on checks?"
                        : usage.plan === "free"
                          ? "Want more checks?"
                          : "Top up or change your plan"
                    }
                    onSubscribed={handleSubscribed}
                  />
                </section>
              )}

              {/* Have a code? */}
              <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-navy-900">
                      Have a voucher code?
                    </h2>
                    <p className="mt-1 text-slate-600">
                      Verify, redeem, and view your single-use or pack vouchers in{" "}
                      <strong>My vouchers</strong>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("vouchers")}
                    className="rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                  >
                    Open My vouchers{activeVoucherCount > 0 ? ` (${activeVoucherCount} ready)` : ""}
                  </button>
                </div>
              </section>

              <BrokerProfile />

              <MyBrokerCard />
            </>
          )}

          {/* ============ MY VOUCHERS TAB ============ */}
          {tab === "vouchers" && (
            <section className="mt-10 space-y-8">
              <div>
                <h2 className="font-display text-3xl font-bold text-navy-900">
                  My vouchers
                </h2>
                <p className="mt-2 text-slate-600">
                  Verify and redeem voucher codes, or claim vouchers issued to your account email.
                </p>
              </div>

              {usage && (
                <div className="grid gap-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Current plan
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-navy-900">
                      {planLabel(usage.plan)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Paid checks left
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-navy-900">
                      {isUnlimited(usage) ? "Unlimited" : usage.paidChecks}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Total paid bought
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-navy-900">
                      {usage.paidBought}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Free checks used
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-navy-900">
                      {usage.freeUsed} / {FREE_CHECKS}
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Verify & redeem a code
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Enter any voucher code to inspect its plan and check count before redeeming.
                </p>
                <div className="mt-4 max-w-md">
                  <VoucherRedeem
                    onRedeemed={() => {
                      setUsage(loadUsage());
                      setJustSubscribed(takeJustSubscribed());
                      refreshVouchers();
                      fetch("/api/me", { cache: "no-store" })
                        .then((r) => r.json())
                        .then((d) => {
                          if (d.usage) setUsage(mirrorUsage(d.usage));
                        })
                        .catch(() => {});
                    }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-navy-900">
                      Your voucher history
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Vouchers issued to your email or redeemed on your account.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={refreshVouchers}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-navy-900 hover:bg-slate-50"
                  >
                    {vouchersLoading ? "Refreshing..." : "Refresh"}
                  </button>
                </div>

                {voucherMsg && (
                  <p
                    className={`mt-4 rounded-lg px-3 py-2 text-sm font-medium ${
                      voucherMsg.kind === "ok"
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {voucherMsg.text}
                  </p>
                )}

                {vouchers.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-500">
                    {vouchersLoading
                      ? "Loading your vouchers..."
                      : "No vouchers tied to your account yet. When you purchase a plan and receive a voucher, it will appear here."}
                  </p>
                ) : (
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-4">Code</th>
                          <th className="py-2 pr-4">Plan</th>
                          <th className="py-2 pr-4">Checks</th>
                          <th className="py-2 pr-4">Status</th>
                          <th className="py-2 pr-4">Issued</th>
                          <th className="py-2">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {vouchers.map((v) => {
                          const displayCode = v.code ?? `${v.codePrefix}-••••`;
                          return (
                            <tr key={v.id}>
                              <td className="py-3 pr-4 font-mono text-xs font-semibold text-navy-900">
                                {displayCode}
                              </td>
                              <td className="py-3 pr-4 text-slate-700">
                                {planLabel(v.plan)}
                              </td>
                              <td className="py-3 pr-4 text-slate-700">
                                {v.checksTotal > 0 ? `${v.checksTotal}` : "Unlimited"}
                              </td>
                              <td className="py-3 pr-4">
                                {v.status === "active" && (
                                  <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                    Ready to redeem
                                  </span>
                                )}
                                {v.status === "redeemed" && (
                                  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                                    Redeemed
                                    {v.redeemedAt
                                      ? ` (${new Date(v.redeemedAt).toLocaleDateString("en-GB")})`
                                      : ""}
                                  </span>
                                )}
                                {v.status === "expired" && (
                                  <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                                    Expired
                                  </span>
                                )}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-500">
                                {new Date(v.createdAt).toLocaleDateString("en-GB")}
                              </td>
                              <td className="py-3">
                                {v.status === "active" && v.code ? (
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (v.code) {
                                          navigator.clipboard.writeText(v.code).catch(() => {});
                                          setCopiedVoucherId(v.id);
                                          setTimeout(() => setCopiedVoucherId(null), 2000);
                                        }
                                      }}
                                      className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                                    >
                                      {copiedVoucherId === v.id ? "Copied" : "Copy"}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={redeemingVoucherId === v.id}
                                      onClick={async () => {
                                        if (!v.code) return;
                                        setRedeemingVoucherId(v.id);
                                        setVoucherMsg(null);
                                        try {
                                          const res = await fetch("/api/voucher/redeem", {
                                            method: "POST",
                                            headers: { "content-type": "application/json" },
                                            body: JSON.stringify({ code: v.code }),
                                          });
                                          const data = await res.json();
                                          if (!res.ok) {
                                            setVoucherMsg({
                                              kind: "error",
                                              text: data.error || "Could not redeem voucher.",
                                            });
                                            return;
                                          }
                                          if (data.usage) {
                                            setUsage(mirrorUsage(data.usage));
                                          }
                                          setVoucherMsg({
                                            kind: "ok",
                                            text: `Redeemed ${planLabel(data.plan)}. Your account checks are updated.`,
                                          });
                                          refreshVouchers();
                                        } catch {
                                          setVoucherMsg({
                                            kind: "error",
                                            text: "Network error redeeming voucher.",
                                          });
                                        } finally {
                                          setRedeemingVoucherId(null);
                                        }
                                      }}
                                      className="rounded bg-gold-500 px-2.5 py-1 text-xs font-semibold text-navy-950 hover:bg-gold-400 disabled:opacity-50"
                                    >
                                      {redeemingVoucherId === v.id ? "Redeeming..." : "Redeem now"}
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ============ MY CHECKS TAB ============ */}
          {tab === "checks" && (
            <section className="mt-10">
              <h2 className="font-display text-3xl font-bold text-navy-900">
                My checks
              </h2>
              <p className="mt-2 text-slate-600">
                Every check you ran, newest first.
              </p>
              {/* Filters */}
              <div className="mt-6 flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    aria-pressed={filter === f.id}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      filter === f.id
                        ? "border-navy-900 bg-navy-900 text-white"
                        : "border-slate-300 bg-white text-navy-900 hover:border-gold-500"
                    }`}
                  >
                    {f.label} ({filterCounts[f.id]})
                  </button>
                ))}
              </div>
              {checks === null ? (
                <p className="mt-6 text-slate-500">Loading your checks…</p>
              ) : list.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center shadow-card">
                  <p className="font-display text-2xl font-bold text-navy-900">
                    No checks yet
                  </p>
                  <p className="mt-3 text-slate-600">
                    Run your first check — it takes about two minutes, and
                    your first {FREE_CHECKS} are free.
                  </p>
                  <Link
                    href="/check"
                    className="mt-6 inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                  >
                    Run your first check →
                  </Link>
                </div>
              ) : filteredChecks.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center shadow-card">
                  <p className="font-display text-2xl font-bold text-navy-900">
                    Nothing here
                  </p>
                  <p className="mt-3 text-slate-600">
                    No checks match this filter yet. Try another filter, or
                    run a new check.
                  </p>
                  <Link
                    href="/check"
                    className="mt-6 inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                  >
                    Run a check →
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mt-6 space-y-4">
                    {filteredChecks.map((check) => (
                      <div
                        key={check.id}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <h3 className="text-lg font-bold text-navy-900">
                            {check.goods || "Untitled shipment"}
                          </h3>
                          <span className="text-sm text-slate-500">
                            {formatDate(check.date)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          {check.corridor}
                          {check.hsCode ? ` · HS ${check.hsCode}` : ""}
                        </p>
                        <p className="mt-3 font-semibold text-navy-900">
                          {check.verdict}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {check.passCount} pass · {check.flagCount} need a
                          look · {check.fixCount} need a fix
                        </p>
                        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenCheckId(
                                openCheckId === check.id ? null : check.id,
                              )
                            }
                            className="text-sm font-semibold text-gold-700 underline"
                          >
                            {openCheckId === check.id
                              ? "Hide report ↑"
                              : "View report →"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyShare(check)}
                            className="text-sm font-semibold text-gold-700 underline"
                          >
                            {copiedShareId === check.id
                              ? "Private share link copied ✓"
                              : "Create & copy share link"}
                          </button>
                          {check.fixedPapers && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadFixedPapers(check)
                              }
                              className="text-sm font-semibold text-gold-700 underline"
                            >
                              Download fixed papers (PDF)
                            </button>
                          )}
                          <Link
                            href="/check"
                            className="text-sm font-semibold text-gold-700 underline"
                          >
                            Check again →
                          </Link>
                        </p>
                        {openCheckId === check.id && (
                          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                            <h4 className="font-bold text-navy-900">
                              What the check found
                            </h4>
                            {check.findings && check.findings.length > 0 ? (
                              <div className="mt-4 space-y-6">
                                {(
                                  [
                                    {
                                      key: "fix",
                                      title: "What to fix",
                                      titleClass: "text-red-700",
                                      items: check.findings.filter(
                                        (f) => f.result === "fix",
                                      ),
                                    },
                                    {
                                      key: "flag",
                                      title: "Needs a look",
                                      titleClass: "text-gold-700",
                                      items: check.findings.filter(
                                        (f) => f.result === "flag",
                                      ),
                                    },
                                    {
                                      key: "pass",
                                      title: "Passed",
                                      titleClass: "text-emerald-700",
                                      items: check.findings.filter(
                                        (f) => f.result === "pass",
                                      ),
                                    },
                                  ] as const
                                ).map(
                                  (group) =>
                                    group.items.length > 0 && (
                                      <div key={group.key}>
                                        <h5
                                          className={`font-bold ${group.titleClass}`}
                                        >
                                          {group.title} ({group.items.length})
                                        </h5>
                                        <ul className="mt-3 space-y-4">
                                          {group.items.map((finding, i) => {
                                            const badge = resultBadge(
                                              finding.result,
                                            );
                                            return (
                                              <li key={i}>
                                                <span
                                                  className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase ${badge.className}`}
                                                >
                                                  {badge.label}
                                                </span>
                                                <p className="mt-2 font-semibold text-navy-900">
                                                  {finding.check}
                                                </p>
                                                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                                  {finding.explanation}
                                                </p>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    ),
                                )}
                              </div>
                            ) : (
                              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                {check.passCount} pass · {check.flagCount}{" "}
                                need a look · {check.fixCount} need a fix.
                                Full findings were not saved for this check —
                                run it again to get the complete report.
                              </p>
                            )}
                            <div className="mt-5 flex flex-wrap gap-3">
                              <button
                                type="button"
                                onClick={() => handleDownloadReport(check)}
                                className="rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800"
                              >
                                Download this report (PDF) ↓
                              </button>
                              <a
                                href={whatsappReportUrl(check)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-emerald-500"
                              >
                                Send to my broker on WhatsApp →
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href="/check"
                      className="inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                    >
                      Check another file →
                    </Link>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-red-400 hover:text-red-700"
                    >
                      {confirmClear
                        ? "Tap again to clear all history"
                        : "Clear history"}
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ============ NOTIFICATIONS TAB ============ */}
          {tab === "notifications" && (
            <section className="mt-10">
              <h2 className="font-display text-3xl font-bold text-navy-900">
                Notifications
              </h2>
              <p className="mt-2 text-slate-600">
                Messages from Jumcart. When we send you a message, it shows
                up here — no email needed.
              </p>
              {announcements.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center shadow-card">
                  <p className="font-display text-2xl font-bold text-navy-900">
                    No messages yet
                  </p>
                  <p className="mt-3 text-slate-600">
                    When Jumcart sends you a message, it shows up here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {announcements.map((a) => {
                    const unread = isUnread(a);
                    return (
                      <div
                        key={a.id}
                        className={`rounded-2xl border bg-white p-6 shadow-card ${
                          unread
                            ? "border-gold-300"
                            : "border-slate-200"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className={`mt-2 h-3 w-3 shrink-0 rounded-full ${
                              unread ? "bg-gold-500" : "bg-slate-200"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                              <h3 className="text-lg font-bold text-navy-900">
                                {a.title}
                              </h3>
                              {unread && (
                                <span className="rounded-full bg-gold-500 px-2.5 py-0.5 text-xs font-bold text-navy-950">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="mt-2 leading-relaxed text-slate-600">
                              {a.message}
                            </p>
                            <p className="mt-3 text-sm text-slate-500">
                              {formatDate(a.at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="mt-8 text-sm text-slate-500">
                Messages are saved. The newest 10 are kept.
              </p>
            </section>
          )}

          {/* ============ MY DATA TAB ============ */}
          {tab === "data" && (
            <>
              {/* My data */}
              <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  My data
                </h2>
                <p className="mt-2 leading-relaxed text-slate-600">
                  Your plan, your checks, and your history belong to you.
                  Download a copy any time, or delete everything from this
                  device.
                </p>
                <div className="mt-6 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
                  >
                    Download my data (PDF) ↓
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAll}
                    className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-red-400 hover:text-red-700"
                  >
                    {confirmDeleteAll
                      ? "Tap again to delete all my data"
                      : "Delete all my data"}
                  </button>
                </div>
                {dataDeleted && (
                  <p
                    role="status"
                    className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
                  >
                    Your data is deleted.
                  </p>
                )}
              </section>

              {/* Take my checks with me */}
              <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Take my checks with me
                </h2>
                <p className="mt-2 leading-relaxed text-slate-600">
                  Your checks are saved here. Download a copy to keep them,
                  or bring checks from another phone or computer here.
                </p>

                <h3 className="mt-6 font-bold text-navy-900">
                  Download or copy my checks
                </h3>
                {checks !== null && checks.length === 0 && (
                  <p className="mt-2 text-sm text-slate-600">
                    You have no saved checks yet — run a check first, then
                    you can take it with you.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={handleExportDownload}
                    disabled={!checks || checks.length === 0}
                    className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Download my checks ↓
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCopy}
                    disabled={!checks || checks.length === 0}
                    className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {copiedChecks ? "Copied ✓" : "Copy my checks"}
                  </button>
                </div>

                <h3 className="mt-8 font-bold text-navy-900">
                  Bring checks here
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Pick a jumcart-trade-my-checks.json file, or paste the
                  checks below. Checks already here are skipped.
                </p>
                <div className="mt-4">
                  <label
                    htmlFor="import-file"
                    className="text-sm font-semibold text-navy-900"
                  >
                    Choose a checks file
                  </label>
                  <input
                    id="import-file"
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFilePick}
                    className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-navy-900 file:px-5 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-navy-800"
                  />
                </div>
                <div className="mt-4">
                  <label
                    htmlFor="import-paste"
                    className="text-sm font-semibold text-navy-900"
                  >
                    Or paste your checks here
                  </label>
                  <textarea
                    id="import-paste"
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    rows={4}
                    placeholder="Paste the checks JSON here…"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-mono text-sm text-navy-900 outline-none focus:border-gold-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleImportText(pasteText)}
                    disabled={pasteText.trim() === ""}
                    className="mt-3 rounded-full bg-navy-900 px-7 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Import checks
                  </button>
                </div>
                {importNote && (
                  <p
                    role="status"
                    className={`mt-4 rounded-lg border px-4 py-3 text-sm font-semibold ${
                      importNote.kind === "ok"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-red-200 bg-red-50 text-red-800"
                    }`}
                  >
                    {importNote.text}
                  </p>
                )}
              </section>
            </>
          )}

          <p className="mt-10 text-sm text-slate-500">
            Your checks are saved.
          </p>
        </div>
      </div>
    </div>
  );
}
