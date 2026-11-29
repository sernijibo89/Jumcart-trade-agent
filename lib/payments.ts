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
  formatNaira,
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

/**
 * Amount in the smallest unit Paystack expects (kobo for Naira):
 * ₦15,000 → 1500000, ₦56,000 → 5600000, ₦70,000 → 7000000,
 * ₦286,000 → 28600000.
 */
export function planAmountCents(plan: Plan): number {
  if (plan === "single") return SINGLE_PRICE * 100;
  if (plan === "pack") return PACK_PRICE * 100;
  if (plan === "broker") return BROKER_PRICE * 100;
  if (plan === "broker-monthly") return BROKER_MONTHLY_PRICE * 100;
  return 0;
}

export function planPriceLabel(plan: Plan): string {
  if (plan === "single") return `${formatNaira(SINGLE_PRICE)} for 1 check`;
  if (plan === "pack") return `${formatNaira(PACK_PRICE)} for ${PACK_CHECKS} checks`;
  if (plan === "broker") return `${formatNaira(BROKER_PRICE)} per cleared shipment`;
  if (plan === "broker-monthly")
    return `${formatNaira(BROKER_MONTHLY_PRICE)} for ${BROKER_MONTHLY_DAYS} days`;
  return "Free";
}
