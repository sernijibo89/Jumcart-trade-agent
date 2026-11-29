import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";

const ROLES = ["broker", "exporter", "other"] as const;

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
  const corridor =
    typeof body.corridor === "string" ? body.corridor.trim() : "ng-gh";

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

  if (!supabaseIsConfigured()) {
    return NextResponse.json(
      {
        error:
          "The waitlist is not connected yet. The database keys are not set on this server. Your details were not saved — please try again later.",
      },
      { status: 503 },
    );
  }

  const client = getServiceClient();
  if (!client) {
    return NextResponse.json(
      { error: "The waitlist is not connected yet. Please try again later." },
      { status: 503 },
    );
  }

  const { error } = await client.from("waitlist").insert({
    name,
    company: company || null,
    email,
    role: role || "other",
    corridor,
  });

  if (error) {
    return NextResponse.json(
      { error: "We could not save your details right now. Please try again later." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Thank you. You are on the list. We will write to you when your corridor opens.",
  });
}
