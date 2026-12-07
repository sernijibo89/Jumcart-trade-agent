// Payment config, read from the site's environment variables.
// The user sets these in Vercel — Project Settings → Environment Variables.
// Nothing here is shown to users; the checkout panel only shows the
// payment buttons for the methods that are set up.

import {
  BROKER_MONTHLY_DAYS,
  BROKER_MONTHLY_PRICE,
  BROKER_PRICE,
  PACK_CHECKS,
  PACK_PRICE,
  SINGLE_CHECKS,
  SINGLE_PRICE,
  type Plan,
} from "@/lib/usage";

export {
  BROKER_MONTHLY_DAYS,
  BROKER_MONTHLY_PRICE,
  BROKER_PRICE,
  PACK_CHECKS,
  PACK_PRICE,
  SINGLE_CHECKS,
  SINGLE_PRICE,
};
export type { Plan };

// BUYING_ENABLED — one switch for every buy button on the site.
// Buying is OFF until the payment backend is wired (Supabase +
// a live checkout link). While this is false, every plan buy
// button is disabled and the site says plainly "Buying opens when
// the payment backend is ready." Flip this to true the day
// payments are wired — no other code change is needed. The free
// demo check and the voucher box are not buy buttons, so this
// switch never touches them.
export const BUYING_ENABLED = false;

export function paystackPublicKey(): string {
  return process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ?? "";
}

export function paystackConfigured(): boolean {
  return paystackPublicKey().length > 0;
}

export function nombaCheckoutUrl(): string {
  return process.env.NEXT_PUBLIC_NOMBA_CHECKOUT_URL ?? "";
}

export function nombaConfigured(): boolean {
  return nombaCheckoutUrl().length > 0;
}

// Flutterwave payment link (USD). Same manual flow as Nomba: the buyer
// pays on Flutterwave's page, then redeems the voucher code we send them.
// Flutterwave is the USD route because Paystack here is Naira-only.
export function flutterwaveCheckoutUrl(): string {
  return process.env.NEXT_PUBLIC_FLUTTERWAVE_CHECKOUT_URL ?? "";
}

export function flutterwaveConfigured(): boolean {
  return flutterwaveCheckoutUrl().length > 0;
}

/**
 * Amount in the smallest unit Paystack expects (cents):
 * $10 → 1000, $39 → 3900, $49 → 4900, $199 → 19900.
 * NOTE: Paystack inline is USD here. This account is Naira-only, so the
 * Paystack button must stay off until USD is enabled on the account —
 * USD checkout runs through the Flutterwave (or Nomba) link instead.
 */
export function planAmountCents(plan: Plan): number {
  if (plan === "single") return SINGLE_PRICE * 100;
  if (plan === "pack") return PACK_PRICE * 100;
  if (plan === "broker") return BROKER_PRICE * 100;
  if (plan === "broker-monthly") return BROKER_MONTHLY_PRICE * 100;
  return 0;
}

export function planPriceLabel(plan: Plan): string {
  if (plan === "single") return `$${SINGLE_PRICE} for 1 check`;
  if (plan === "pack") return `$${PACK_PRICE} for ${PACK_CHECKS} checks`;
  if (plan === "broker") return `$${BROKER_PRICE} per cleared shipment`;
  if (plan === "broker-monthly")
    return `$${BROKER_MONTHLY_PRICE} for ${BROKER_MONTHLY_DAYS} days`;
  return "Free";
}

// Payscribe payment links (USD), one fixed link per plan — the route
// Jibo chose 6 Dec 2026. Buyer pays on Payscribe, then redeems the
// voucher code we send them.
export function payscribeCheckoutUrl(plan: Plan): string {
  if (plan === "single") return process.env.NEXT_PUBLIC_PAYSCRIBE_SINGLE_URL ?? "";
  if (plan === "pack") return process.env.NEXT_PUBLIC_PAYSCRIBE_PACK_URL ?? "";
  if (plan === "broker") return process.env.NEXT_PUBLIC_PAYSCRIBE_BROKER_URL ?? "";
  if (plan === "broker-monthly")
    return process.env.NEXT_PUBLIC_PAYSCRIBE_BROKER_MONTHLY_URL ?? "";
  return "";
}

export function payscribeConfigured(): boolean {
  return (
    payscribeCheckoutUrl("single").length > 0 &&
    payscribeCheckoutUrl("pack").length > 0 &&
    payscribeCheckoutUrl("broker").length > 0 &&
    payscribeCheckoutUrl("broker-monthly").length > 0
  );
}
