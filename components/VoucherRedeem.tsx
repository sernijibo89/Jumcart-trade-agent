"use client";

import { useState } from "react";
import {
  applyBrokerCheckout,
  applyBrokerMonthlyCheckout,
  applyPackCheckout,
  applySingleCheckout,
  type Plan,
} from "@/lib/usage";
import {
  PLAN_PRICES,
  recordTransaction,
  type PaidPlan,
} from "@/lib/transactions";

// "Have a code?" — redeem a voucher code (given after a Nomba payment,
// or by the site owner). A good code credits the checks straight away.
export default function VoucherRedeem({
  onRedeemed,
}: {
  onRedeemed?: (plan: Plan) => void;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/voucher/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: clean }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        plan?: Plan;
        error?: string;
      };
      if (res.ok && data.ok && data.plan) {
        if (data.plan === "single") applySingleCheckout();
        else if (data.plan === "pack") applyPackCheckout();
        else if (data.plan === "broker") applyBrokerCheckout();
        else applyBrokerMonthlyCheckout();
        // A voucher that worked is real money in: record it once.
        // The voucher code is the key — redeeming the same code again
        // on this device is never counted twice.
        recordTransaction({
          plan: data.plan as PaidPlan,
          amount: PLAN_PRICES[data.plan as PaidPlan],
          method: "voucher",
          note: `Voucher ${clean}`,
          sourceKey: `voucher:${clean}`,
        });
        setDone(true);
        setMessage("Your checks are ready.");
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
        Have a code?
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id="voucher-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="JT-XXXXXX"
          autoCapitalize="characters"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 font-mono uppercase focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
        />
        <button
          type="submit"
          disabled={busy || code.trim().length === 0}
          className="shrink-0 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
        >
          {busy ? "Checking…" : "Use code"}
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2 text-sm font-medium text-red-800">
          {message}
        </p>
      )}
    </form>
  );
}
