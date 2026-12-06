import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, roleForToken } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase";

// POST { email | "all", subject, body } — message one user or everyone,
// straight into their dashboard inbox. Admin only.
export async function POST(req: Request) {
  if (roleForToken(cookies().get(SESSION_COOKIE)?.value ?? "") !== "admin")
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = (await req.json()) as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const to = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const text = typeof body.body === "string" ? body.body.trim() : "";
  if (!to || !subject || !text)
    return NextResponse.json({ error: "Pick a user and write subject + message." }, { status: 400 });
  const client = getServiceClient();
  if (!client) return NextResponse.json({ error: "Database not connected." }, { status: 503 });
  let recipients = [to];
  if (to === "all") {
    const { data } = await client.from("profiles").select("email").limit(500);
    recipients = (data ?? []).map((r) => r.email);
  }
  if (recipients.length === 0)
    return NextResponse.json({ error: "No users yet." }, { status: 400 });
  const { error } = await client.from("messages").insert(
    recipients.map((email) => ({ email, subject, body: text })),
  );
  if (error) return NextResponse.json({ error: "Could not send. Try again." }, { status: 500 });
  return NextResponse.json({ ok: true, sent: recipients.length });
}
