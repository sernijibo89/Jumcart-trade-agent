"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BROKER_PRICE,
  PACK_CHECKS,
  PACK_PRICE,
  subscribeBroker,
  subscribePack,
  type Plan,
} from "@/lib/usage";

/**
 * The two paid plans, with demo-checkout buttons.
 * No real payment exists yet — tapping a button saves the plan on this
 * device only, and the dashboard says so in plain words.
 *
 * On the check page (out of checks) the buttons take the user to the
 * dashboard. On the dashboard itself, pass onSubscribed to refresh in place.
 */
export default function SubscribePanel({
  heading,
  onSubscribed,
}: {
  heading?: string;
  onSubscribed?: (plan: Plan) => void;
}) {
  const router = useRouter();

  function pick(plan: Plan) {
    if (plan === "pack") subscribePack();
    else subscribeBroker();
    if (onSubscribed) {
      onSubscribed(plan);
    } else {
      router.push("/dashboard");
    }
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
        that, you pay only for what you use.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-bold text-navy-900">5 checks — ${PACK_PRICE}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            For exporters. ${PACK_PRICE} buys {PACK_CHECKS} checks. Use them on
            any corridor, any time. Suggested price.
          </p>
          <button
            type="button"
            onClick={() => pick("pack")}
            className="mt-5 w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Get {PACK_CHECKS} checks — ${PACK_PRICE}
          </button>
        </div>

        <div className="rounded-2xl border border-navy-900 bg-navy-950 p-6 text-white">
          <h3 className="text-lg font-bold">Broker plan — ${BROKER_PRICE}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            For licensed brokers. ${BROKER_PRICE} per cleared shipment,
            unlimited checks. You pay only when a shipment clears. Suggested
            price.
          </p>
          <button
            type="button"
            onClick={() => pick("broker")}
            className="mt-5 w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Broker plan — ${BROKER_PRICE} per cleared shipment
          </button>
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        Demo checkout — no payment is taken yet. Real payments open when the
        database is connected. No card details are asked for anywhere on this
        site.
      </p>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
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
