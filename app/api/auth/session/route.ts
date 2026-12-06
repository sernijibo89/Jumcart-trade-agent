import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SESSION_COOKIE, userSessionToken } from "@/lib/auth";
import { getOrCreateProfile } from "@/lib/profile";

// POST { accessToken } — verify a Supabase magic-link token server-side
// and set our session cookie for that user.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = (await req.json()) as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!accessToken || !url || !key)
    return NextResponse.json({ error: "Sign-in is not set up yet." }, { status: 503 });
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error || !data.user?.email)
    return NextResponse.json({ error: "That link has expired. Ask for a new code." }, { status: 401 });
  const email = data.user.email.toLowerCase();
  await getOrCreateProfile(email);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, userSessionToken(email), {
    httpOnly: true, sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
