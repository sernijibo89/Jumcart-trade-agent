// "My broker profile" — the broker's own details, saved in this browser only.
// No account, no database, no payment. When sign-in and monthly billing
// arrive (with Supabase), this profile moves to the server.

export interface BrokerProfile {
  name: string;
  company: string;
  email: string;
  phone: string;
  usualCorridor: string; // corridor id, e.g. "ng-gh", or "" when not set
  notes: string; // e.g. "my usual shippers"
}

export const BROKER_PROFILE_KEY = "jumcart-trade-broker-profile";

export const EMPTY_PROFILE: BrokerProfile = {
  name: "",
  company: "",
  email: "",
  phone: "",
  usualCorridor: "",
  notes: "",
};

function isBrokerProfile(value: unknown): value is BrokerProfile {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.name === "string" &&
    typeof p.company === "string" &&
    typeof p.email === "string" &&
    typeof p.phone === "string" &&
    typeof p.usualCorridor === "string" &&
    typeof p.notes === "string"
  );
}

export function loadBrokerProfile(): BrokerProfile | null {
  try {
    const raw = window.localStorage.getItem(BROKER_PROFILE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isBrokerProfile(parsed) ? parsed : null;
  } catch {
    // Storage unavailable or the saved profile is bad — no profile.
    return null;
  }
}

export function saveBrokerProfile(p: BrokerProfile): void {
  try {
    window.localStorage.setItem(BROKER_PROFILE_KEY, JSON.stringify(p));
  } catch {
    // Storage full or unavailable — the profile simply is not saved.
  }
}

export function clearBrokerProfile(): void {
  try {
    window.localStorage.removeItem(BROKER_PROFILE_KEY);
  } catch {
    // Already gone, or storage is unavailable — nothing to do.
  }
}
