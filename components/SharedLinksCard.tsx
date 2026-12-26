"use client";

import { useEffect, useState } from "react";

interface SharedLinkItem {
  id: string;
  goods: string;
  corridor: string;
  verdict: string;
  expiresAt: string;
  revokedAt: string | null;
  viewCount: number;
  createdAt: string;
}

function fmt(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function SharedLinksCard({ refreshKey = 0 }: { refreshKey?: number }) {
  const [links, setLinks] = useState<SharedLinkItem[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadLinks() {
    try {
      const res = await fetch("/api/share", { cache: "no-store" });
      if (res.status === 401) {
        setLinks([]);
        return;
      }
      const data = (await res.json()) as { ok?: boolean; links?: SharedLinkItem[] };
      if (res.ok && data.ok && Array.isArray(data.links)) {
        setLinks(data.links);
      } else {
        setLinks([]);
      }
    } catch {
      setLinks([]);
    }
  }

  useEffect(() => {
    loadLinks();
  }, [refreshKey]);

  async function revoke(id: string) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/share/revoke/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Could not revoke link.");
        return;
      }
      setLinks((prev) =>
        (prev ?? []).map((item) =>
          item.id === id ? { ...item, revokedAt: new Date().toISOString() } : item,
        ),
      );
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusyId(null);
    }
  }

  if (links === null || links.length === 0) return null;

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <h2 className="font-display text-2xl font-bold text-navy-900">
        Shared report links
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Manage private links you have created. Revoked or expired links stop
        working immediately.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="mt-4 divide-y divide-slate-200">
        {links.map((item) => {
          const isRevoked = Boolean(item.revokedAt);
          const isExpired = Date.parse(item.expiresAt) <= Date.now();
          const status = isRevoked
            ? "Revoked"
            : isExpired
              ? "Expired"
              : "Active";
          return (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="font-semibold text-navy-900">
                  {item.goods || "Untitled shipment"} · {item.corridor}
                </p>
                <p className="text-xs text-slate-500">
                  Created {fmt(item.createdAt)} · Expires {fmt(item.expiresAt)} ·{" "}
                  {item.viewCount} view{item.viewCount === 1 ? "" : "s"} ·{" "}
                  <span
                    className={
                      status === "Active"
                        ? "font-semibold text-emerald-700"
                        : "font-semibold text-slate-500"
                    }
                  >
                    {status}
                  </span>
                </p>
              </div>
              {status === "Active" && (
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => revoke(item.id)}
                  className="rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-60"
                >
                  {busyId === item.id ? "Revoking…" : "Revoke link"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
