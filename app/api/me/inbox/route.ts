import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, emailForUserToken } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase";

// GET — my inbox. POST { id } — mark read.
export async function GET() {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const client = getServiceClient();
  if (!client) return NextResponse.json({ messages: [] });
  const { data } = await client
    .from("messages")
    .select("id, subject, body, read_at, created_at")
    .eq("email", email)
    .order("created_at", { ascending: false })
    .limit(50);
  return NextResponse.json({ ok: true, messages: data ?? [] });
}

export async function POST(req: Request) {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = (await req.json()) as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const client = getServiceClient();
  if (client && typeof body.id === "string") {
    await client.from("messages")
      .update({ read_at: new Date().toISOString() })
      .eq("id", body.id).eq("email", email);
  }
  return NextResponse.json({ ok: true });
}
