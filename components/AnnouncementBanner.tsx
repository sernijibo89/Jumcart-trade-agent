"use client";

import { useEffect, useState } from "react";
import {
  ANNOUNCEMENT_EVENT,
  ANNOUNCEMENT_KEY,
  loadAnnouncement,
  type Announcement,
} from "@/lib/announcement";

// Gold banner at the top of every page, for messages the admin sends.
// Dismissing it hides it for this visit only — it shows again on the
// next visit until the admin clears it.
export default function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [dismissedAt, setDismissedAt] = useState<string | null>(null);

  useEffect(() => {
    function refresh() {
      setAnnouncement(loadAnnouncement());
    }
    refresh();
    function onStorage(e: StorageEvent) {
      if (e.key === ANNOUNCEMENT_KEY) refresh();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener(ANNOUNCEMENT_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(ANNOUNCEMENT_EVENT, refresh);
    };
  }, []);

  if (!announcement || dismissedAt === announcement.at) return null;

  return (
    <div className="bg-gold-500 text-navy-950">
      <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-3">
        <p className="flex-1 text-sm leading-relaxed">
          <span className="font-bold">{announcement.title}</span>
          {announcement.message ? ` — ${announcement.message}` : ""}
        </p>
        <button
          type="button"
          aria-label="Dismiss this message"
          onClick={() => setDismissedAt(announcement.at)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg font-bold leading-none transition hover:bg-navy-950/10"
        >
          ×
        </button>
      </div>
    </div>
  );
}
