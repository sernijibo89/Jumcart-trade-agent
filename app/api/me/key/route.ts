import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { SESSION_COOKIE, emailForUserToken } from "@/lib/auth";
import { getOrCreateProfile, saveProfile } from "@/lib/profile";

// POST — create/rotate my API key. Shown once; only its hash is stored.
// DELETE — revoke my API key.
export async function POST() {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  await getOrCreateProfile(email);
  const key = `jt_live_${randomBytes(24).toString("hex")}`;
  const hash = createHash("sha256").update(key).digest("hex");
  const saved = await saveProfile(email, {
    api_key_hash: hash,
    api_key_prefix: key.slice(0, 12),
  } as never);
  if (!saved) return NextResponse.json({ error: "Could not save the key. Try again." }, { status: 500 });
  return NextResponse.json({ ok: true, key });
}

export async function DELETE() {
  const email = emailForUserToken(cookies().get(SESSION_COOKIE)?.value ?? "");
  if (!email) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const saved = await saveProfile(email, { api_key_hash: null, api_key_prefix: null } as never);
  return NextResponse.json({ ok: Boolean(saved) });
}
