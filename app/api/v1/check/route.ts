// POST /api/v1/check — the public API.
// One endpoint: send a pack, get the same verdicts the website gives.
//
// Auth: the x-api-key header, REQUIRED. Never accept a key in the URL —
// keys in URLs leak into logs. A key is a plan code (see lib/api-keys.ts).
// If VOUCHER_SECRET is not set, the route answers 503 and accepts
// nothing — fail closed, never accept a key it cannot verify.
//
// The check itself reuses the website's flow exactly: the same 7
// deterministic rules (lib/checks.ts), the same AI double-check when it
// is set up, the same summary, and the same save into the shared checks
// table — so admin counts include API checks. The only difference from
// /api/check is the auth, the allowance check, and the two extra fields
// tucked into the saved result (apiKeyHash, apiPlan) so usage can be
// counted from real rows. The website route is untouched.
//
// Response: { ok, verdict, checks, fixGuide, ref, shareUrl, plan, checksLeft, aiNote }.
// verdict is "passed", "needs a look" or "needs a fix". "Passed" on the
// site means fixCount === 0 — that is also what earns a certificate —
// so a "needs a look" verdict (flags only, nothing to fix) still earns
// one. checksLeft is null for unlimited plans. fixGuide is the
// how-to-fix guide: one entry per fix finding, each with plain steps.
// It is empty when nothing needs a fix, or when the AI guide could
// not run — the findings still stand on their own.

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { aiIsConfigured, runAiCheck, runFixGuide, type FixGuide } from "@/lib/ai-check";
import {
  apiKeyHash,
  apiPlanForKey,
  API_KEY_LIMITS,
  countApiUsage,
  monthlyPassEnded,
  recordApiUsageInMemory,
} from "@/lib/api-keys";
import { reportRef } from "@/lib/check-report-pdf";
import {
  runDeterministicChecks,
  summarise,
  type ShipmentInput,
} from "@/lib/checks";
import { corridorLabel, findCorridor } from "@/lib/corridors";
import { createSharedReport } from "@/lib/share-server";
import type { SavedCheck } from "@/lib/saved-checks";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";
import { voucherSecret } from "@/lib/voucher";
import { createHash } from "node:crypto";
import { consumeCheck } from "@/lib/profile";
import { clientIp, rateLimited } from "@/lib/rate-limit";

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function POST(req: NextRequest) {
  // 1. The key. Header only — never the URL.
  const key = req.headers.get("x-api-key") ?? "";
  if (!key.trim()) {
    return NextResponse.json(
      {
        error:
          "Add your API key in the x-api-key header. Keys are never sent in the URL.",
      },
      { status: 401 },
    );
  }

  // 2. Keys are not set up yet — fail closed.
  const secret = voucherSecret();
  if (!secret) {
    return NextResponse.json(
      { error: "API keys are not set up yet. Please try again later." },
      { status: 503 },
    );
  }

  if (rateLimited(`api:${clientIp(req)}`, 120, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many API calls. Try again in an hour." }, { status: 429 });
  }
  // 3a. Per-user key: tied to one account, burns that account's checks.
  let userEmail: string | null = null;
  let userUsage = null;
  if (key.startsWith("jt_live_") && supabaseIsConfigured()) {
    const keyHash = createHash("sha256").update(key).digest("hex");
    const client = getServiceClient();
    const { data: profile } = await client!
      .from("profiles").select("email").eq("api_key_hash", keyHash).maybeSingle();
    if (!profile) {
      return NextResponse.json({ error: "That API key is not valid. Create a new one in your dashboard." }, { status: 401 });
    }
    userEmail = profile.email as string;
    userUsage = await consumeCheck(userEmail);
    if (!userUsage) {
      return NextResponse.json({ error: "Your checks are done. Buy more checks to keep going." }, { status: 429 });
    }
  }
  // 3b. Legacy shared plan key.
  const plan = userEmail ? userUsage!.plan : apiPlanForKey(key, secret);
  if (!plan) {
    return NextResponse.json(
      {
        error:
          "That API key does not match any plan. Check the key and try again.",
      },
      { status: 401 },
    );
  }

  // 4. Allowance. The count is read before this check runs.
  const hash = apiKeyHash(key);
  const usage = userEmail ? { count: 0, firstSeen: null } : await countApiUsage(hash);
  const limit = userEmail ? { checks: null, monthlyDays: null } : API_KEY_LIMITS[plan as never];
  if (!userEmail && plan === "broker-monthly" && monthlyPassEnded(usage.firstSeen)) {
    return NextResponse.json(
      {
        error:
          "The 30-day pass for this key has ended. Buy it again to renew, and you will get a new key.",
      },
      { status: 429 },
    );
  }
  if (limit.checks !== null && usage.count >= limit.checks) {
    return NextResponse.json(
      {
        error:
          "This key has used all its checks. Buy more checks to keep going.",
      },
      { status: 429 },
    );
  }

  // 5. The pack. Same fields as the website form, same leniency:
  // empty fields are not rejected — the checks flag them as fixes,
  // exactly like the website does.
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "The request body was not valid JSON." },
      { status: 400 },
    );
  }

  const input: ShipmentInput = {
    exporterName: asString(body.exporterName),
    importerName: asString(body.importerName),
    packingExporterName: asString(body.packingExporterName),
    goodsDescription: asString(body.goodsDescription),
    hsCode: asString(body.hsCode),
    declaredValue: asString(body.declaredValue),
    currency: asString(body.currency),
    quantity: asString(body.quantity),
    unit: asString(body.unit),
    unitPrice: asString(body.unitPrice),
    originCountry: asString(body.originCountry),
    destinationCountry: asString(body.destinationCountry),
    invoiceNumber: asString(body.invoiceNumber),
    packingListRef: asString(body.packingListRef),
  };

  // 6. The same checks as the website: 7 deterministic rules first,
  // then the AI double-check when it is set up. Never blocks the answer.
  const corridor = findCorridor(asString(body.corridor));
  const findings = runDeterministicChecks(input, corridor);

  let aiUsed = false;
  let aiNote =
    "AI double-check is off for now. The 7 rules checks above are the full result.";
  if (aiIsConfigured()) {
    const aiFindings = await runAiCheck(input);
    if (aiFindings && aiFindings.length > 0) {
      findings.push(...aiFindings);
      aiUsed = true;
      aiNote = "AI check ran on the same details you sent.";
    } else {
      aiNote =
        "The AI double-check could not run this time. The 7 rules checks above are the full result.";
    }
  }

  const summary = summarise(findings);
  const verdict =
    summary.fixCount > 0
      ? "needs a fix"
      : summary.flagCount > 0
        ? "needs a look"
        : "passed";

  // 6b. Fix guide — one extra AI call, only when something needs a
  // fix. Fails soft: no guide, no error, findings still show.
  // Returned as `fixGuide`, one entry per fix finding.
  let fixGuide: FixGuide[] = [];
  const fixFindings = findings.filter((f) => f.result === "fix");
  if (fixFindings.length > 0) {
    const guides = await runFixGuide(input, fixFindings);
    if (guides) fixGuide = guides;
  }

  // 7. Save it the same way the website does, so admin counts include
  // API checks. The key's hash and plan ride inside the saved result
  // so usage can be counted from real rows. A missing database never
  // breaks the check.
  const now = new Date().toISOString();
  let checkId: string | null = null;
  if (supabaseIsConfigured()) {
    try {
      const client = getServiceClient();
      const { data: inserted, error } = await client!
        .from("checks")
        .insert({
          corridor: corridor.id,
          hs_code: input.hsCode || null,
          result: { summary, findings, apiKeyHash: hash, apiPlan: plan },
          email: userEmail,
        })
        .select("id")
        .single();
      if (error) console.error("v1 checks insert failed:", error.code, error.message);
      else checkId = (inserted?.id as string | undefined) ?? null;
    } catch (err) {
      console.error("v1 checks insert threw:", err);
    }
  } else {
    recordApiUsageInMemory(hash);
  }

  // 8. Opaque share link — only created when tied to an authenticated account.
  const shared: SavedCheck = {
    id: checkId ?? `api-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: now,
    corridor: corridorLabel(corridor),
    goods: input.goodsDescription,
    hsCode: input.hsCode,
    verdict: summary.verdict,
    passCount: summary.passCount,
    flagCount: summary.flagCount,
    fixCount: summary.fixCount,
    findings: findings.map((f) => ({
      check: f.check,
      result: f.result,
      explanation: f.explanation,
    })),
    exporterName: input.exporterName,
    importerName: input.importerName,
    quantity: input.quantity,
    unit: input.unit,
    unitPrice: input.unitPrice,
    packingExporterName: input.packingExporterName,
    declaredValue: input.declaredValue,
    currency: input.currency,
    invoiceNumber: input.invoiceNumber,
    packingListRef: input.packingListRef,
    originCountry: input.originCountry,
    destinationCountry: input.destinationCountry,
  };

  let shareUrl: string | null = null;
  if (userEmail && supabaseIsConfigured()) {
    const created = await createSharedReport({
      snapshot: shared,
      ownerEmail: userEmail,
      checkId,
    });
    if (created) {
      shareUrl = `https://www.jumcart.com/share/${created.token}`;
    }
  }

  return NextResponse.json({
    ok: true,
    verdict,
    checks: findings,
    fixGuide,
    ref: reportRef(now),
    shareUrl,
    plan,
    checksLeft:
      limit.checks === null ? null : Math.max(0, limit.checks - usage.count - 1),
    aiNote,
    aiUsed,
  });
}
