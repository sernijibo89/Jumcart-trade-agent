import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SESSION_COOKIE, userSessionToken } from "@/lib/auth";
import { getOrCreateProfile, referralCodeFor, saveProfile } from "@/lib/profile";
import { getServiceClient } from "@/lib/supabase";
import { clientIp, rateLimited } from "@/lib/rate-limit";

// POST { action: "signup"|"signin"|"reset", email, password }
// Accounts live in Supabase Auth. Signup sends a verification email;
// signin sets our session cookie; reset emails a reset link.
function anon() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

function safeNextPath(raw: unknown): string {
  if (typeof raw !== "string") return "/dashboard";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/dashboard";
  }
  return trimmed;
}

function callbackUrl(req: Request, nextPath: string): string {
  const originHeader = req.headers.get("origin");
  let base = "https://www.jumcart.com";
  if (originHeader && /^https?:\/\/[^/]+$/i.test(originHeader)) {
    base = originHeader;
  } else {
    try {
      base = new URL(req.url).origin;
    } catch {
      // keep production fallback
    }
  }
  const suffix = nextPath && nextPath !== "/dashboard" ? `?next=${encodeURIComponent(nextPath)}` : "";
  return `${base}/auth/callback${suffix}`;
}

export async function POST(req: Request) {
  if (rateLimited(`pw:${clientIp(req)}`, 20, 15 * 60 * 1000))
    return NextResponse.json({ error: "Too many tries. Wait 15 minutes." }, { status: 429 });
  let body: Record<string, unknown>;
  try { body = (await req.json()) as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const action = body.action;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const nextPath = safeNextPath(body.next);
  if (!/.+@.+\..+/.test(email))
    return NextResponse.json({ error: "Enter a correct email." }, { status: 400 });
  const supabase = anon();
  if (!supabase) return NextResponse.json({ error: "Accounts are not set up yet." }, { status: 503 });

  if (action === "reset") {
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "https://www.jumcart.com/auth/reset",
    });
    return NextResponse.json({ ok: true, message: "If that email has an account, a reset link is on its way." });
  }
  if (password.length < 8)
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  if (action === "signup") {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: callbackUrl(req, nextPath) },
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    const newProfile = await getOrCreateProfile(email);
    const ref = typeof body.ref === "string" ? body.ref.toUpperCase() : "";
    if (ref && newProfile && newProfile.free_used === 0 && newProfile.paid_bought === 0) {
      const client = getServiceClient();
      if (client) {
        const { data: all } = await client.from("profiles").select("email, paid_checks, paid_bought").limit(500);
        const referrer = (all ?? []).find((r) => referralCodeFor(r.email) === ref && r.email !== email);
        if (referrer) {
          await saveProfile(email, { paid_checks: newProfile.paid_checks + 2, paid_bought: newProfile.paid_bought + 2 });
          await saveProfile(referrer.email, { paid_checks: referrer.paid_checks + 2, paid_bought: referrer.paid_bought + 2 });
        }
      }
    }
    if (data.session) {
      const res = NextResponse.json({ ok: true, redirect: nextPath });
      res.cookies.set(SESSION_COOKIE, userSessionToken(email), {
        httpOnly: true, sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/", maxAge: 7 * 24 * 60 * 60,
      });
      return res;
    }
    return NextResponse.json({ ok: true, verify: true, message: "Account created. Check your email and tap the verify link — it takes you straight back." });
  }

  if (action === "signin") {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user)
      return NextResponse.json({ error: "Email or password is wrong. Or verify your email first." }, { status: 401 });
    await getOrCreateProfile(email);
    const res = NextResponse.json({ ok: true, redirect: nextPath });
    res.cookies.set(SESSION_COOKIE, userSessionToken(email), {
      httpOnly: true, sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  }
  return NextResponse.json({ error: "Bad action." }, { status: 400 });
}
