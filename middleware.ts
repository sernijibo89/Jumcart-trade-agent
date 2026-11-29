// Sign-in wall PAUSED on 29 Nov 2026 — Jibo asked for direct access to
// the admin dashboard for now, and the wall comes back later.
// This file is now a pass-through: /admin and /dashboard open without
// a sign-in. To bring the wall back, restore the redirect logic (the
// old version is in git history, the commit before v0.8.26).
// The sign-in page (/signin), the password helpers (lib/auth.ts) and
// the auth API routes are all still in the project, untouched.

import { NextResponse } from "next/server";

export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/dashboard", "/dashboard/:path*"],
};
