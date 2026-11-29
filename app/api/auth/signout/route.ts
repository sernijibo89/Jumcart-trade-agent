import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

// GET → clears the sign-in cookie and sends you home.
export async function GET(req: Request) {
  const res = NextResponse.redirect(new URL("/", req.url));
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
