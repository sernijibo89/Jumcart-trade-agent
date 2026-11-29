// Site announcements — written by the admin, shown to every visitor.
// Saved in this browser only (localStorage). The banner listens to the
// window "storage" event (other tabs) and to ANNOUNCEMENT_EVENT
// (same tab), so a message sent from the admin tab appears live.
// The dashboard Notifications tab reads the same history — one
// message sent on the admin page shows up in the user's inbox.

export interface Announcement {
  id: string;
  title: string;
  message: string;
  at: string; // ISO date string
}

export const ANNOUNCEMENT_KEY = "jumcart-trade-announcement";
export const ANNOUNCEMENT_HISTORY_KEY = "jumcart-trade-announcements";
export const ANNOUNCEMENT_READ_KEY = "jumcart-trade-announcements-read";
export const ANNOUNCEMENT_EVENT = "jumcart-announcement";

const MAX_HISTORY = 10;

// Messages saved before history existed have no id — the date stands in.
function normalize(value: unknown): Announcement | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (
    (v.id !== undefined && typeof v.id !== "string") ||
    typeof v.title !== "string" ||
    typeof v.message !== "string" ||
    typeof v.at !== "string"
  ) {
    return null;
  }
  return {
    id: typeof v.id === "string" && v.id ? v.id : v.at,
    title: v.title,
    message: v.message,
    at: v.at,
  };
}

export function loadAnnouncement(): Announcement | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ANNOUNCEMENT_KEY);
    if (!raw) return null;
    return normalize(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** The last 10 messages, newest first. Falls back to the single live
 * message when the history was written before history existed. */
export function loadAnnouncements(): Announcement[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ANNOUNCEMENT_HISTORY_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const list = parsed
          .map(normalize)
          .filter((a): a is Announcement => a !== null);
        if (list.length > 0) return list.slice(0, MAX_HISTORY);
      }
    }
  } catch {
    // A broken history must never hide the live message.
  }
  const single = loadAnnouncement();
  return single ? [single] : [];
}

function storeHistory(list: Announcement[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ANNOUNCEMENT_HISTORY_KEY,
      JSON.stringify(list.slice(0, MAX_HISTORY)),
    );
  } catch {
    // A blocked store must never break the page.
  }
}

function notify(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ANNOUNCEMENT_EVENT));
  }
}

export function saveAnnouncement(
  title: string,
  message: string,
): Announcement {
  const announcement: Announcement = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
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
      const history = [
        announcement,
        ...loadAnnouncements().filter((a) => a.id !== announcement.id),
      ].slice(0, MAX_HISTORY);
      storeHistory(history);
      notify();
    } catch {
      // A blocked store must never break the page.
    }
  }
  return announcement;
}

/** Remove one message from the history. When it is the live message,
 * the banner goes away too. */
export function deleteAnnouncement(id: string): void {
  if (typeof window === "undefined") return;
  try {
    storeHistory(loadAnnouncements().filter((a) => a.id !== id));
    const latest = loadAnnouncement();
    if (latest && latest.id === id) {
      window.localStorage.removeItem(ANNOUNCEMENT_KEY);
    }
    notify();
  } catch {
    // Ignore — deleting a message is never critical.
  }
}

/** Take the live message down. It leaves the history too, so users
 * stop seeing it in their Notifications tab. */
export function clearAnnouncement(): void {
  if (typeof window === "undefined") return;
  try {
    const latest = loadAnnouncement();
    if (latest) {
      storeHistory(loadAnnouncements().filter((a) => a.id !== latest.id));
    }
    window.localStorage.removeItem(ANNOUNCEMENT_KEY);
    notify();
  } catch {
    // Ignore — clearing an announcement is never critical.
  }
}

/** Remove every message, live and past. */
export function clearAllAnnouncements(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ANNOUNCEMENT_KEY);
    window.localStorage.removeItem(ANNOUNCEMENT_HISTORY_KEY);
    notify();
  } catch {
    // Ignore — clearing messages is never critical.
  }
}

// Read state for the Notifications tab: the date of the newest message
// the user has seen. A message is unread when it is newer than that.
export function loadAnnouncementsReadAt(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ANNOUNCEMENT_READ_KEY);
  } catch {
    return null;
  }
}

export function markAnnouncementsRead(newestAt: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANNOUNCEMENT_READ_KEY, newestAt);
  } catch {
    // Ignore — read state is a nicety, never critical.
  }
}
