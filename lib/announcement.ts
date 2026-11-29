// Site announcements — written by the admin, shown to every visitor.
// Saved in this browser only (localStorage). The banner listens to the
// window "storage" event (other tabs) and to ANNOUNCEMENT_EVENT
// (same tab), so a message sent from the admin tab appears live.

export interface Announcement {
  title: string;
  message: string;
  at: string; // ISO date string
}

export const ANNOUNCEMENT_KEY = "jumcart-trade-announcement";
export const ANNOUNCEMENT_EVENT = "jumcart-announcement";

function isAnnouncement(value: unknown): value is Announcement {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.title === "string" &&
    typeof v.message === "string" &&
    typeof v.at === "string"
  );
}

export function loadAnnouncement(): Announcement | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ANNOUNCEMENT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isAnnouncement(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAnnouncement(
  title: string,
  message: string,
): Announcement {
  const announcement: Announcement = {
    title: title.trim(),
    message: message.trim(),
    at: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        ANNOUNCEMENT_KEY,
        JSON.stringify(announcement),
      );
      window.dispatchEvent(new Event(ANNOUNCEMENT_EVENT));
    } catch {
      // A blocked store must never break the page.
    }
  }
  return announcement;
}

export function clearAnnouncement(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ANNOUNCEMENT_KEY);
    window.dispatchEvent(new Event(ANNOUNCEMENT_EVENT));
  } catch {
    // Ignore — clearing an announcement is never critical.
  }
}
