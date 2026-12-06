// Sign-in wall — restored 6 Dec 2026 at Jibo's request.
// /admin needs the admin password, /dashboard needs the dashboard
// password (the admin password opens both). No valid session cookie
// means a redirect to /signin with the destination kept.
// Fail-closed: if no passwords are set in Vercel, dashboards stay
// locked until they are set.
// Edge-safe: token check uses Web Crypto, not node:crypto. The token
// format matches lib/auth.ts — SHA-256 hex of "role:password".

import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "jt-auth";

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function roleForToken(token: string): Promise<"admin" | "user" | null> {
  if (!token) return null;
  const admin = process.env.ADMIN_PASSWORD ?? "";
  if (admin && token === (await sha256Hex(`admin:${admin}`))) return "admin";
  const user = process.env.DASHBOARD_PASSWORD ?? "";
  if (user && token === (await sha256Hex(`user:${user}`))) return "user";
  // OTP user token: u.<email b64url>.<sha256(user:email:adminPassword)>
  const parts = token.split(".");
  if (admin && parts.length === 3 && parts[0] === "u") {
    try {
      const email = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
      if (token === `u.${parts[1]}.${await sha256Hex(`user:${email}:${admin}`)}`)
        return "user";
    } catch {}
  }
  return null;
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const role = await roleForToken(req.cookies.get(SESSION_COOKIE)?.value ?? "");
  const allowed = path.startsWith("/admin") ? role === "admin" : role !== null;
  if (allowed) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/signin";
  url.search = "";
  url.searchParams.set(
    "next",
    path.startsWith("/admin") ? "/admin" : "/dashboard",
  );
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/dashboard", "/dashboard/:path*"],
};
