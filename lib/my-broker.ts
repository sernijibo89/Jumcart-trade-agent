// "My broker" — the broker an EXPORTER works with, saved here so
// the check page can send a pack straight to them. Plain text only:
// a name and a way to reach them. Nothing is looked up and no broker
// is ever invented — when nothing is saved, the card says so and the
// send button falls back to the normal WhatsApp share.
//
// This is not the broker's own profile (lib/broker-profile.ts): that
// one is the broker's own details. This one is the exporter's saved
// broker. When accounts arrive, the broker can see the packs shared
// with them — for now, sharing is the link, and the card says so.

export interface MyBroker {
  name: string;
  phone: string; // digits, e.g. +234 800 000 0000 — typed by the user
  email: string;
}

export const MY_BROKER_KEY = "jumcart-trade-my-broker";

export const EMPTY_MY_BROKER: MyBroker = { name: "", phone: "", email: "" };

function isMyBroker(value: unknown): value is MyBroker {
  if (typeof value !== "object" || value === null) return false;
  const b = value as Record<string, unknown>;
  return (
    typeof b.name === "string" &&
    typeof b.phone === "string" &&
    typeof b.email === "string"
  );
}

export function loadMyBroker(): MyBroker | null {
  try {
    const raw = window.localStorage.getItem(MY_BROKER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isMyBroker(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveMyBroker(b: MyBroker): void {
  try {
    window.localStorage.setItem(MY_BROKER_KEY, JSON.stringify(b));
  } catch {
    // Storage full or unavailable — the broker simply is not saved.
  }
}

export function clearMyBroker(): void {
  try {
    window.localStorage.removeItem(MY_BROKER_KEY);
  } catch {
    // Already gone, or storage is unavailable — nothing to do.
  }
}

/** Digits only, for a wa.me link. Empty when no phone was saved. */
export function myBrokerPhoneDigits(b: MyBroker | null): string {
  if (!b) return "";
  return b.phone.replace(/[^0-9]/g, "");
}
