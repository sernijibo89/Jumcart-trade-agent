// Gate for the two dashboards. /admin needs the admin password;
// /dashboard needs the dashboard password (the admin password works too).
// Anyone signed out is sent to /signin, with ?next= saying where they
// were headed. Everything else on the site stays public.
//
// Note: middleware runs on the Edge, where node:crypto is not available,
// so the SHA-256 here uses WebCrypto (crypto.subtle). The value must
// match lib/auth.ts: SHA-256 hex of "role:password".

import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "jt-auth";

async function sha256Hex(text: string): Promise<string> {
  const data = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(data))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function roleForToken(
  token: string,
): Promise<"admin" | "user" | null> {
  if (!token) return null;
  const admin = process.env.ADMIN_PASSWORD ?? "";
  if (admin && token === (await sha256Hex(`admin:${admin}`))) return "admin";
  const user = process.env.DASHBOARD_PASSWORD ?? "";
  if (user && token === (await sha256Hex(`user:${user}`))) return "user";
  return null;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE)?.value ?? "";
  const role = await roleForToken(token);

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isDashboardPage =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  if (isAdminPage && role !== "admin") {
    const url = req.nextUrl.clone();
    url.pathname = "/signin";
    url.searchParams.set("next", "/admin");
    return NextResponse.redirect(url);
  }
  if (isDashboardPage && role !== "admin" && role !== "user") {
    const url = req.nextUrl.clone();
    url.pathname = "/signin";
    url.searchParams.set("next", "/dashboard");
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/dashboard", "/dashboard/:path*"],
};
