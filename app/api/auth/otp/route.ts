import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SESSION_COOKIE, userSessionToken } from "@/lib/auth";
import { getOrCreateProfile } from "@/lib/profile";
import { clientIp, rateLimited } from "@/lib/rate-limit";

// User sign-in with Supabase email OTP.
// POST { action: "send", email }   -> emails a 6-digit code
// POST { action: "verify", email, code } -> checks it, sets session

function anonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function POST(req: Request) {
  if (rateLimited(`otp:${clientIp(req)}`, 10, 15 * 60 * 1000))
    return NextResponse.json({ error: "Too many code requests. Wait 15 minutes." }, { status: 429 });
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const action = body.action;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  const supabase = anonClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Email sign-in is not set up yet. Try again soon." },
      { status: 503 },
    );
  }

  if (action === "send") {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: "https://www.jumcart.com/auth/callback" },
    });
    if (error) {
      console.error("otp send failed:", error.message);
      return NextResponse.json(
        { error: "We could not send the code. Check the email and try again." },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true });
  }

  if (action === "verify") {
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!code) {
      return NextResponse.json({ error: "Enter the code from your email." }, { status: 400 });
    }
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });
    if (error || !data.user) {
      return NextResponse.json(
        { error: "That code is wrong or has expired. Ask for a new one." },
        { status: 401 },
      );
    }
    await getOrCreateProfile(email);
    const res = NextResponse.json({ ok: true, redirect: "/dashboard" });
    res.cookies.set(SESSION_COOKIE, userSessionToken(email), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  }

  return NextResponse.json({ error: "Bad request." }, { status: 400 });
}
