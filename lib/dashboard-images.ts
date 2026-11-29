// Dashboard pictures. Two kinds live here:
// 1. The corridor pictures, reused from the admin set
// (lib/admin-images.ts) — the same five per-file Dropbox links,
// already public. No new links needed for those.
// 2. Three NEW pictures made for the dashboard (29 Nov 2026).
// Their Dropbox links start PRIVATE — Jibo flips each to
// "Anyone with the link" in his Dropbox app, the same way he
// flipped the admin pictures. Flipping does not change the
// address, so the pictures appear with no code change after that.
// Until then the picture hides itself (the dashboard hides any
// picture that fails to load) instead of showing a broken image.
// The raw URLs use the same per-file pattern as the admin pictures:
// https://dl.dropboxusercontent.com/scl/fi/<id>/<file>?rlkey=<key>

import { ADMIN_IMAGES } from "./admin-images";

const RAW = "https://dl.dropboxusercontent.com/scl/fi";

export const DASHBOARD_IMAGES: Record<string, string> = {
  // New — dashboard banner: broker and exporter shaking hands over
  // checked papers at a desk, port behind them at sunrise.
  // Dropbox: /Jumcart Trade/img-dashboard-banner.webp
  // Shared link (starts private, needs flipping):
  // https://www.dropbox.com/scl/fi/ftb825etkoe5dqet2g4bl/img-dashboard-banner.webp?rlkey=qnjtee9t1phprao1m3c1jhegg&dl=0
  banner: `${RAW}/ftb825etkoe5dqet2g4bl/img-dashboard-banner.webp?rlkey=qnjtee9t1phprao1m3c1jhegg`,
  // New — "Papers you still need": a stack of stamped papers with a
  // gold check mark and a magnifying glass.
  // Dropbox: /Jumcart Trade/img-papers-still-need.webp
  // Shared link (starts private, needs flipping):
  // https://www.dropbox.com/scl/fi/pg4ogqdb2f6shckqfhwqi/img-papers-still-need.webp?rlkey=a730cikpwlxhmyopfjpwbl27x&dl=0
  papers: `${RAW}/pg4ogqdb2f6shckqfhwqi/img-papers-still-need.webp?rlkey=a730cikpwlxhmyopfjpwbl27x`,
  // New — launch countdown: a calendar with a gold star, port cranes
  // behind it at sunrise.
  // Dropbox: /Jumcart Trade/img-launch-countdown.webp
  // Shared link (starts private, needs flipping):
  // https://www.dropbox.com/scl/fi/cwedmr4xra9t5nomq09cf/img-launch-countdown.webp?rlkey=tmw0j02buzafir9nuwg983b1c&dl=0
  countdown: `${RAW}/cwedmr4xra9t5nomq09cf/img-launch-countdown.webp?rlkey=tmw0j02buzafir9nuwg983b1c`,
  // Reused — the five corridor pictures from the admin set.
  "corridor-ng-gh": ADMIN_IMAGES["corridor-ng-gh"] ?? "",
  "corridor-ng-ke": ADMIN_IMAGES["corridor-ng-ke"] ?? "",
  "corridor-ng-za": ADMIN_IMAGES["corridor-ng-za"] ?? "",
  "corridor-gh-ng": ADMIN_IMAGES["corridor-gh-ng"] ?? "",
  "corridor-ke-ug": ADMIN_IMAGES["corridor-ke-ug"] ?? "",
  // Reused — the admin banner (African port at sunrise), already public.
  adminBanner: ADMIN_IMAGES.banner ?? "",
};
