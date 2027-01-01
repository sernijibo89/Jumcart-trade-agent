"use client";

import { useState } from "react";
import Link from "next/link";
import {
  checksLeft,
  mirrorUsage,
  type Plan,
  type Usage,
} from "@/lib/usage";
import {
  PLAN_PRICES,
  recordTransaction,
  type PaidPlan,
} from "@/lib/transactions";

export default function VoucherRedeem({
  onRedeemed,
}: {
  onRedeemed?: (plan: Plan) => void;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [preview, setPreview] = useState<{
    valid: boolean;
    message: string;
    plan?: Plan;
    checksTotal?: number;
  } | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function checkVoucher() {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setChecking(true);
    setMessage("");
    setRequiresAuth(false);
    setPreview(null);
    try {
      const res = await fetch(
        `/api/voucher/redeem?code=${encodeURIComponent(clean)}`,
        { cache: "no-store" },
      );
      const data = (await res.json()) as {
        valid?: boolean;
        plan?: Plan;
        checksTotal?: number;
        message?: string;
        error?: string;
      };
      if (res.status === 401) {
        setRequiresAuth(true);
        setMessage(data.error ?? "Sign in with your email first to use a voucher.");
        return;
      }
      setPreview({
        valid: Boolean(data.valid),
        plan: data.plan,
        checksTotal: data.checksTotal,
        message: data.message ?? data.error ?? "Could not verify code.",
      });
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setBusy(true);
    setMessage("");
    setRequiresAuth(false);
    try {
      const res = await fetch("/api/voucher/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: clean }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        plan?: Plan;
        checksTotal?: number;
        usage?: Usage | null;
        error?: string;
      };
      if (res.status === 401) {
        setRequiresAuth(true);
        setMessage(data.error ?? "Sign in with your email first to redeem a voucher.");
        return;
      }
      if (res.ok && data.ok && data.plan) {
        const synced = data.usage ? mirrorUsage(data.usage) : null;
        const left = synced ? checksLeft(synced) : null;
        const leftText =
          left === null
            ? ""
            : left === Number.POSITIVE_INFINITY
              ? " Unlimited checks active."
              : ` Remaining checks: ${left}.`;
        recordTransaction({
          plan: data.plan as PaidPlan,
          amount: PLAN_PRICES[data.plan as PaidPlan],
          method: "voucher",
          note: `Voucher ${clean}`,
          sourceKey: `voucher:${clean}`,
        });
        setDone(true);
        setPreview(null);
        setMessage(
          data.plan === "single"
            ? `Single-use check voucher redeemed (1 check).${leftText}`
            : data.plan === "pack"
              ? `5-check pack voucher redeemed (5 checks).${leftText}`
              : `Broker plan activated.${leftText}`,
        );
        onRedeemed?.(data.plan);
      } else {
        setMessage(
          data.error ?? "That code did not work. Check it and try again.",
        );
      }
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p
        role="status"
        className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
      >
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={redeem} className="mt-3">
      <label
        htmlFor="voucher-code"
        className="block text-sm font-semibold text-navy-900"
      >
        Have a voucher code?
      </label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input
          id="voucher-code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setPreview(null);
            setMessage("");
          }}
          placeholder="JT-XXXX-XXXX"
          autoCapitalize="characters"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 font-mono uppercase focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
        />
        <button
          type="button"
          disabled={checking || busy || code.trim().length === 0}
          onClick={checkVoucher}
          className="shrink-0 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 disabled:opacity-60"
        >
          {checking ? "Checking…" : "Verify"}
        </button>
        <button
          type="submit"
          disabled={busy || code.trim().length === 0}
          className="shrink-0 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
        >
          {busy ? "Redeeming…" : "Use code"}
        </button>
      </div>
      {preview && (
        <p
          role="status"
          className={`mt-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
            preview.valid
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {preview.message}
        </p>
      )}
      {message && (
        <p role="status" className="mt-2 text-sm font-medium text-red-800">
          {message}{" "}
          {requiresAuth && (
            <Link href="/signin?next=/dashboard" className="underline">
              Sign in →
            </Link>
          )}
        </p>
      )}
    </form>
  );
}
