"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BROKER_MONTHLY_DAYS,
  BROKER_MONTHLY_PRICE,
  BROKER_PRICE,
  PACK_CHECKS,
  PACK_PRICE,
  SINGLE_PRICE,
  applyBrokerCheckout,
  applyBrokerMonthlyCheckout,
  applyPackCheckout,
  applySingleCheckout,
  savePendingPlan,
  type Plan,
} from "@/lib/usage";
import {
  BUYING_ENABLED,
  flutterwaveCheckoutUrl,
  flutterwaveConfigured,
  nombaCheckoutUrl,
  nombaConfigured,
  paystackConfigured,
  paystackPublicKey,
  planAmountCents,
  planPriceLabel,
  payscribeCheckoutUrl,
  payscribeConfigured,
} from "@/lib/payments";
import VoucherRedeem from "@/components/VoucherRedeem";
import {
  PLAN_PRICES,
  recordTransaction,
  type PaidPlan,
} from "@/lib/transactions";

// Paystack's inline popup, loaded from their script. Typed here because
// the script adds it to the window at run time.
declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: {
        key: string;
        email: string;
        amount: number;
        currency: string;
        metadata?: Record<string, string>;
        callback: (response: { reference: string }) => void;
        onClose: () => void;
      }) => { openIframe: () => void };
    };
  }
}

function loadPaystackScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.PaystackPop) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.PaystackPop));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// The four paid plans, with real checkout: Paystack, Flutterwave, Nomba,
// or a voucher code. When no checkout method is configured yet, picking a plan saves it as
// pending and the dashboard asks the user to complete payment.
//
// On the check page (out of checks) a paid plan takes the user to the
// dashboard. On the dashboard itself, pass onSubscribed to refresh in place.
export default function SubscribePanel({
  heading,
  onSubscribed,
}: {
  heading?: string;
  onSubscribed?: (plan: Plan) => void;
}) {
  const router = useRouter();
  const [payingPlan, setPayingPlan] = useState<Plan | null>(null);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const paystackOn = paystackConfigured();
  const nombaOn = nombaConfigured();
  const flutterwaveOn = flutterwaveConfigured();
  const payscribeOn = payscribeConfigured();
  const anyPayment = paystackOn || nombaOn || flutterwaveOn || payscribeOn;

  function finish(plan: Plan) {
    if (onSubscribed) {
      onSubscribed(plan);
    } else {
      router.push("/dashboard");
    }
  }

  function credit(plan: Plan) {
    if (plan === "single") applySingleCheckout();
    else if (plan === "pack") applyPackCheckout();
    else if (plan === "broker") applyBrokerCheckout();
    else if (plan === "broker-monthly") applyBrokerMonthlyCheckout();
    // Paystack said the payment went through — that is real money in.
    // The time is the key, so one payment is never counted twice.
    if (plan !== "free") {
      recordTransaction({
        plan: plan as PaidPlan,
        amount: PLAN_PRICES[plan as PaidPlan],
        method: "paystack",
        note: "Paystack checkout",
        sourceKey: `checkout:${plan}:${Date.now()}`,
      });
    }
    finish(plan);
  }

  // No checkout method configured: save the plan as pending and go to the
  // dashboard, where the user is told how to complete payment.
  function pickPending(plan: Plan) {
    savePendingPlan(plan);
    finish(plan);
  }

  function payWithNomba(plan: Plan) {
    // Remember which plan the user picked, so the voucher code they enter
    // next is expected — the code itself carries the plan, so this is only
    // for the dashboard banner if they leave and come back.
    savePendingPlan(plan);
    window.open(nombaCheckoutUrl(), "_blank", "noopener,noreferrer");
  }

  function payWithFlutterwave(plan: Plan) {
    // Same manual flow as Nomba: pay on Flutterwave's page (USD), then
    // redeem the voucher code we send. This is the USD route — Paystack
    // here is Naira-only.
    savePendingPlan(plan);
    window.open(flutterwaveCheckoutUrl(), "_blank", "noopener,noreferrer");
  }

  function payWithPayscribe(plan: Plan) {
    savePendingPlan(plan);
    fetch("/api/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pendingPlan: plan }),
    }).catch(() => {});
    window.open(payscribeCheckoutUrl(plan), "_blank", "noopener,noreferrer");
  }

  async function payWithPaystack(plan: Plan) {
    const cleanEmail = email.trim();
    if (!/.+@.+\..+/.test(cleanEmail)) {
      setEmailError("Enter your email — Paystack sends your receipt there.");
      return;
    }
    setEmailError("");
    setError("");
    setBusy(true);
    const loaded = await loadPaystackScript();
    if (!loaded || !window.PaystackPop) {
      setBusy(false);
      setError(
        "Paystack did not load. Check your connection and try again.",
      );
      return;
    }
    const handler = window.PaystackPop.setup({
      key: paystackPublicKey(),
      email: cleanEmail,
      amount: planAmountCents(plan),
      currency: "USD",
      metadata: { plan },
      callback: () => {
        setBusy(false);
        setPayingPlan(null);
        credit(plan);
      },
      onClose: () => {
        setBusy(false);
        setPayingPlan(null);
      },
    });
    handler.openIframe();
  }

  function planTitle(plan: Plan): string {
    if (plan === "single") return `1 check — $${SINGLE_PRICE}`;
    if (plan === "pack") return `5 checks — $${PACK_PRICE}`;
    if (plan === "broker") return `Broker plan — $${BROKER_PRICE}`;
    return `Broker monthly — $${BROKER_MONTHLY_PRICE}`;
  }

  function planBlurb(plan: Plan): string {
    if (plan === "single")
      return `For exporters with one file to check. $${SINGLE_PRICE} for 1 check. Use it on any corridor, any time. Suggested price.`;
    if (plan === "pack")
      return `For exporters. $${PACK_PRICE} buys ${PACK_CHECKS} checks — $${(PACK_PRICE / PACK_CHECKS).toFixed(2)} a check. Use them on any corridor, any time. Suggested price.`;
    if (plan === "broker")
      return `For licensed brokers. $${BROKER_PRICE} per cleared shipment, unlimited checks. You pay only when a shipment clears. Suggested price.`;
    return `For busy brokers. $${BROKER_MONTHLY_PRICE} for a ${BROKER_MONTHLY_DAYS}-day pass, unlimited checks. 30-day pass, renew anytime. Suggested price.`;
  }

  function pendingLabel(plan: Plan): string {
    if (plan === "single") return `Get 1 check — $${SINGLE_PRICE}`;
    if (plan === "pack") return `Get ${PACK_CHECKS} checks — $${PACK_PRICE}`;
    if (plan === "broker")
      return `Broker plan — $${BROKER_PRICE} per cleared shipment`;
    return `Broker monthly — $${BROKER_MONTHLY_PRICE} for ${BROKER_MONTHLY_DAYS} days`;
  }

  function planCard(plan: Plan, dark: boolean) {
    const price = planPriceLabel(plan);
    return (
      <div
        className={`rounded-2xl border p-6 ${
          dark ? "border-navy-900 bg-navy-950 text-white" : "border-slate-200 bg-white"
        }`}
      >
        <h3 className="text-lg font-bold">{planTitle(plan)}</h3>
        <p
          className={`mt-2 text-sm leading-relaxed ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {planBlurb(plan)}
        </p>

        {plan === "broker" && (
          <p
            className={`mt-3 rounded-xl px-4 py-3 text-sm font-semibold ${
              dark ? "bg-white/5 text-gold-400" : "bg-gold-100/60 text-navy-900"
            }`}
          >
            Our promise: if a pack we pass gets rejected for a paperwork
            error, your next shipment is free.
          </p>
        )}

        <div className="mt-5 space-y-3">
          {BUYING_ENABLED && paystackOn && (
            <>
              {payingPlan === plan ? (
                <div>
                  <label
                    htmlFor={`paystack-email-${plan}`}
                    className={`block text-sm font-semibold ${
                      dark ? "text-white" : "text-navy-900"
                    }`}
                  >
                    Your email — for your receipt
                  </label>
                  <input
                    id={`paystack-email-${plan}`}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-navy-900 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  />
                  {emailError && (
                    <p className="mt-1 text-sm font-medium text-red-400">
                      {emailError}
                    </p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => payWithPaystack(plan)}
                      className="flex-1 rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60"
                    >
                      {busy ? "Opening Paystack…" : `Pay ${price}`}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setPayingPlan(null)}
                      className={`rounded-full border px-4 py-3 text-sm font-semibold ${
                        dark
                          ? "border-white/30 text-white"
                          : "border-slate-300 text-navy-900"
                      }`}
                    >
                      Back
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setEmailError("");
                    setPayingPlan(plan);
                  }}
                  className="w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                >
                  Pay with Paystack — {price}
                </button>
              )}
            </>
          )}

          {BUYING_ENABLED && payscribeOn && (
            <button
              type="button"
              onClick={() => payWithPayscribe(plan)}
              className="w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
            >
              Pay with Payscribe — {price}
            </button>
          )}

          {BUYING_ENABLED && nombaOn && (
            <button
              type="button"
              onClick={() => payWithNomba(plan)}
              className={`w-full rounded-full px-6 py-3 font-semibold transition ${
                dark
                  ? "border border-white/40 text-white hover:bg-white/10"
                  : "border border-slate-300 text-navy-900 hover:border-gold-500"
              }`}
            >
              Pay with Nomba — {price}
            </button>
          )}

          {BUYING_ENABLED && flutterwaveOn && (
            <button
              type="button"
              onClick={() => payWithFlutterwave(plan)}
              className={`w-full rounded-full px-6 py-3 font-semibold transition ${
                dark
                  ? "border border-white/40 text-white hover:bg-white/10"
                  : "border border-slate-300 text-navy-900 hover:border-gold-500"
              }`}
            >
              Pay with Flutterwave — {price}
            </button>
          )}

          {BUYING_ENABLED && !anyPayment && (
            <button
              type="button"
              onClick={() => pickPending(plan)}
              className="w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
            >
              {pendingLabel(plan)}
            </button>
          )}

          {/* Buying is off until the payment backend is wired
              (BUYING_ENABLED in lib/payments.ts). The button stays
              visible but does nothing — the plan is still there to
              read, and the note below says plainly why it cannot be
              bought yet. */}
          {!BUYING_ENABLED && (
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Buying opens when the payment backend is ready."
              className="w-full cursor-not-allowed rounded-full bg-slate-200 px-6 py-3 font-semibold text-slate-500"
            >
              {pendingLabel(plan)}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gold-200 bg-gold-100/50 p-7 shadow-card sm:p-8">
      {heading && (
        <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
          {heading}
        </h2>
      )}
      <p className="mt-3 leading-relaxed text-slate-700">
        Pick a plan to keep checking. The first 5 demo checks were free — after
        that, you pay only for what you use.{" "}
        {BUYING_ENABLED
          ? "Secure checkout: Paystack, Flutterwave or Nomba."
          : "Buying opens when the payment backend is ready."}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {planCard("single", false)}
        {planCard("pack", false)}
        {planCard("broker", true)}
        {planCard("broker-monthly", true)}
      </div>

      {(nombaOn || flutterwaveOn) && (
        <div className="mt-6 rounded-xl bg-white px-4 py-3 text-sm text-slate-600 shadow-card">
          <p>Paid with a payment link? Enter the code we sent you below.</p>
          <VoucherRedeem onRedeemed={finish} />
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        <Link href="/dashboard" className="text-gold-700 underline">
          Back to my dashboard →
        </Link>
        <Link href="/pricing" className="text-gold-700 underline">
          See pricing →
        </Link>
      </div>
    </div>
  );
}
