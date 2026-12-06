// GET /api/admin/api-keys — the keys for the admin "API keys" section.
// Server only: it reads VOUCHER_SECRET and returns every plan's key,
// so the admin page never computes a key in the browser.
//
// While the sign-in wall is paused, anyone can call this route — the
// same is already true of /api/voucher. When the wall returns, restore
// the admin-session check here (the old voucher route in git history
// shows how it looked). Changing VOUCHER_SECRET in Vercel changes
// every key at once.

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, roleForToken } from "@/lib/auth";
function isAdmin(): boolean {
  return roleForToken(cookies().get(SESSION_COOKIE)?.value ?? "") === "admin";
}

import {
  apiKeyForPlan,
  apiKeyHash,
  apiKeyLabel,
  apiKeyLimitLine,
  API_KEY_LIMITS,
  API_KEY_PLANS,
  countAllApiUsage,
} from "@/lib/api-keys";
import { supabaseIsConfigured } from "@/lib/supabase";
import { voucherSecret } from "@/lib/voucher";

export async function GET() {
  if (!isAdmin()) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const secret = voucherSecret();
  if (!secret) {
    return NextResponse.json(
      { error: "API keys are not set up yet." },
      { status: 503 },
    );
  }

  const { counted, byHash } = await countAllApiUsage();
  const keys = API_KEY_PLANS.map((plan) => {
    const key = apiKeyForPlan(plan, secret);
    const usage = byHash.get(apiKeyHash(key));
    return {
      plan,
      label: apiKeyLabel(plan),
      limitLine: apiKeyLimitLine(plan),
      key,
      limit: API_KEY_LIMITS[plan].checks,
      monthlyDays: API_KEY_LIMITS[plan].monthlyDays,
      // used is null when the count cannot be trusted yet — the admin
      // page says so plainly instead of showing a made-up number.
      used: counted ? (usage?.count ?? 0) : null,
      firstSeen:
        counted && usage?.firstSeen
          ? new Date(usage.firstSeen).toISOString()
          : null,
    };
  });

  return NextResponse.json({
    ok: true,
    counted,
    supabaseConfigured: supabaseIsConfigured(),
    keys,
  });
}
