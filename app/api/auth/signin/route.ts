import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  adminPassword,
  dashboardPassword,
  sessionToken,
  signinReady,
  type DashboardRole,
} from "@/lib/auth";

// POST { password } → { ok: true, role, redirect } or an error.
// The password decides the role: the admin password signs you in as
// admin, the dashboard password as a user. The cookie lasts 7 days.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "The request was not valid." },
      { status: 400 },
    );
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password) {
    return NextResponse.json(
      { error: "Enter your password." },
      { status: 400 },
    );
  }

  if (!signinReady()) {
    return NextResponse.json(
      {
        error:
          "Sign-in is not set up yet. The site owner needs to add the passwords first.",
      },
      { status: 503 },
    );
  }

  let role: DashboardRole | null = null;
  const admin = adminPassword();
  const user = dashboardPassword();
  if (admin && password === admin) role = "admin";
  else if (user && password === user) role = "user";

  if (!role) {
    return NextResponse.json(
      { error: "That password is wrong. Try again." },
      { status: 401 },
    );
  }

  const next = typeof body.next === "string" ? body.next : "";
  const redirect =
    next === "/admin" && role === "admin"
      ? "/admin"
      : next === "/dashboard"
        ? "/dashboard"
        : role === "admin"
          ? "/admin"
          : "/dashboard";

  const res = NextResponse.json({ ok: true, role, redirect });
  res.cookies.set(SESSION_COOKIE, sessionToken(role, password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
