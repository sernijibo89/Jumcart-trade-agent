// Tracks unclaimed guest check UUIDs in localStorage so they can be
// safely attached to the user's Supabase account upon sign-in.

export const GUEST_CHECK_IDS_KEY = "jumcart-guest-check-ids";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function loadGuestCheckIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CHECK_IDS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string" && UUID_RE.test(id));
  } catch {
    return [];
  }
}

export function recordGuestCheckId(id: string | null | undefined): void {
  if (typeof window === "undefined" || !id || !UUID_RE.test(id)) return;
  try {
    const current = loadGuestCheckIds();
    if (current.includes(id)) return;
    const next = [id, ...current].slice(0, 20);
    window.localStorage.setItem(GUEST_CHECK_IDS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function clearGuestCheckIds(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_CHECK_IDS_KEY);
  } catch {
    // ignore
  }
}
