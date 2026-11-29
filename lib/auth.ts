// Dashboard sign-in — server only. Never import this file from a client
// component: it reads the server passwords ADMIN_PASSWORD and
// DASHBOARD_PASSWORD.
//
// Two passwords, two dashboards. The admin password opens /admin. The
// dashboard password opens /dashboard (the admin password opens it too).
// The session cookie holds a SHA-256 of "role:password". Anyone who knows
// the password can make it; anyone who does not cannot fake it. No
// database and no extra secret — changing a password ends old sessions.
// A buyer who redeems a valid voucher code is signed in as a user too
// (see app/api/voucher/redeem/route.ts): the code is proof they paid.

import { createHash, timingSafeEqual } from "node:crypto";

export type DashboardRole = "admin" | "user";

export const SESSION_COOKIE = "jt-auth";

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

export function dashboardPassword(): string {
  return process.env.DASHBOARD_PASSWORD ?? "";
}

export function sessionToken(role: DashboardRole, password: string): string {
  return createHash("sha256").update(`${role}:${password}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function roleForToken(token: string): DashboardRole | null {
  if (!token) return null;
  const admin = adminPassword();
  if (admin && safeEqual(token, sessionToken("admin", admin))) return "admin";
  const user = dashboardPassword();
  if (user && safeEqual(token, sessionToken("user", user))) return "user";
  return null;
}

/** True when at least one dashboard password is set up. */
export function signinReady(): boolean {
  return adminPassword().length > 0 || dashboardPassword().length > 0;
}
