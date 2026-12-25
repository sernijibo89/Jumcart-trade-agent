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
// Turned ON by Jibo on 25 Dec 2026 after all four fixed Flutterwave
// links passed buyer-details tests. The free demo check and voucher
// box are not buy buttons, so this switch never touches them.
export const BUYING_ENABLED = true;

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

// Flutterwave payment links (USD), one fixed link per plan. The buyer
// pays on Flutterwave's page, then redeems the voucher code we send them.
// These four links were created by Jibo and tested without payment on
// 25 Dec 2026: fixed USD amount, buyer details accepted, Card/PayPal/
// Google Pay shown, and no buyer fee added. Environment variables can
// override a link later without a code change.
const FLUTTERWAVE_LINKS: Record<Exclude<Plan, "free">, string> = {
  single: "https://flutterwave.com/pay/jumcart-single-check",
  pack: "https://flutterwave.com/pay/jumcart-5-checks",
  broker: "https://flutterwave.com/pay/jumcart-broker-cleared",
  "broker-monthly": "https://flutterwave.com/pay/jumcart-broker-30-day",
};

export function flutterwaveCheckoutUrl(plan: Plan): string {
  if (plan === "single")
    return (
      process.env.NEXT_PUBLIC_FLUTTERWAVE_SINGLE_URL ??
      FLUTTERWAVE_LINKS.single
    );
  if (plan === "pack")
    return process.env.NEXT_PUBLIC_FLUTTERWAVE_PACK_URL ?? FLUTTERWAVE_LINKS.pack;
  if (plan === "broker")
    return (
      process.env.NEXT_PUBLIC_FLUTTERWAVE_BROKER_URL ??
      FLUTTERWAVE_LINKS.broker
    );
  if (plan === "broker-monthly")
    return (
      process.env.NEXT_PUBLIC_FLUTTERWAVE_BROKER_MONTHLY_URL ??
      FLUTTERWAVE_LINKS["broker-monthly"]
    );
  return "";
}

export function flutterwaveConfigured(): boolean {
  return (
    flutterwaveCheckoutUrl("single").length > 0 &&
    flutterwaveCheckoutUrl("pack").length > 0 &&
    flutterwaveCheckoutUrl("broker").length > 0 &&
    flutterwaveCheckoutUrl("broker-monthly").length > 0
  );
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
