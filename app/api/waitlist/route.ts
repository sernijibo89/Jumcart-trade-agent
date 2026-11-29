import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isKnownCorridor } from "@/lib/corridors";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";

const ROLES = ["broker", "exporter", "other"] as const;

const NOTIFY_EMAIL = "enquiry@jumcart.com";

/**
 * Send the signup to enquiry@jumcart.com via FormSubmit (no key needed).
 * Returns true when FormSubmit accepted it. NOTE: FormSubmit needs a
 * one-time activation — the first submission sends a confirmation email to
 * enquiry@jumcart.com that must be clicked before notifications flow.
 */
async function emailSignup(data: {
  name: string;
  company: string;
  email: string;
  role: string;
  corridor: string;
}): Promise<boolean> {
  try {
    const res = await fetch("https://formsubmit.co/ajax/enquiry@jumcart.com", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        company: data.company || "—",
        role: data.role || "other",
        corridor: data.corridor,
        _subject: "New Jumcart Trade waitlist signup",
        _template: "table",
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return false;
    const json = (await res.json().catch(() => null)) as {
      success?: string;
    } | null;
    // FormSubmit ajax returns { success: "true" } on acceptance.
    return json?.success === "true" || res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "The request body was not valid JSON." },
      { status: 400 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const role = typeof body.role === "string" ? body.role.trim() : "";
  // Tag the signup with the corridor they want. Unknown values fall back
  // to the live corridor, Nigeria -> Ghana.
  const rawCorridor =
    typeof body.corridor === "string" ? body.corridor.trim() : "";
  const corridor = isKnownCorridor(rawCorridor) ? rawCorridor : "ng-gh";

  if (!name || !email) {
    return NextResponse.json(
      { error: "Please give your name and your email address." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "That email address does not look right. Please check it." },
      { status: 400 },
    );
  }
  if (role && !(ROLES as readonly string[]).includes(role)) {
    return NextResponse.json(
      { error: "Role must be broker, exporter, or other." },
      { status: 400 },
    );
  }

  const signup = {
    name,
    company,
    email,
    role: role || "other",
    corridor,
  };

  // 1. Always email the signup to enquiry@jumcart.com — works even when
  // the database is not connected.
  const emailed = await emailSignup(signup);

  // 2. Also save to Supabase when keys are configured.
  let saved = false;
  if (supabaseIsConfigured()) {
    const client = getServiceClient();
    if (client) {
      const { error } = await client.from("waitlist").insert(signup);
      saved = !error;
    }
  }

  if (!emailed && !saved) {
    return NextResponse.json(
      {
        error:
          `We could not save your details right now. Please write directly to ${NOTIFY_EMAIL} and we will add you by hand.`,
      },
      { status: 503 },
    );
  }

  return NextResponse.json({
    ok: true,
    message:
      "Thank you. You are on the list. We will write to you when your corridor opens.",
  });
}
