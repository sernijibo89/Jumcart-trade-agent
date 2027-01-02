import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { aiIsConfigured, runAiCheck, runFixGuide, type FixGuide } from "@/lib/ai-check";
import { runDeterministicChecks, summarise, type ShipmentInput } from "@/lib/checks";
import { findCorridor } from "@/lib/corridors";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { SESSION_COOKIE, adminPassword, emailForUserToken, roleForToken } from "@/lib/auth";
import { consumeCheck } from "@/lib/profile";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { FREE_CHECKS } from "@/lib/usage";

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function POST(req: NextRequest) {
  if (rateLimited(`check:${clientIp(req)}`, 60, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many checks from this connection. Try again in an hour." }, { status: 429 });
  }
  const token = cookies().get(SESSION_COOKIE)?.value ?? "";
  const email = emailForUserToken(token);
  const isAdmin = roleForToken(token) === "admin";
  let usage = null;
  let guestUsed: number | null = null;
  if (email && !isAdmin) {
    usage = await consumeCheck(email);
    if (!usage) {
      return NextResponse.json(
        { error: "Your checks are done — pick a plan to keep checking.", exhausted: true },
        { status: 402 },
      );
    }
  } else if (!isAdmin) {
    // Guest demo: FREE_CHECKS (2) tied to a signed cookie on this device.
    const raw = cookies().get("jt-guest")?.value ?? "";
    const [countStr, sig] = raw.split(".");
    const expect = createHash("sha256").update(`guest:${countStr}:${adminPassword()}`).digest("hex").slice(0, 16);
    guestUsed = sig === expect ? Math.min(FREE_CHECKS, parseInt(countStr) || 0) : 0;
    if (guestUsed >= FREE_CHECKS) {
      return NextResponse.json(
        { error: `Your ${FREE_CHECKS} free demo checks are done. Sign in with your email or pick a plan to keep checking.`, exhausted: true },
        { status: 402 },
      );
    }
    guestUsed += 1;
  }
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

  // 1. Deterministic rules first — these always run, with or without AI.
  // The selected corridor's pack drives the HS and documents checks.
  // Unknown corridor values fall back to Nigeria -> Ghana.
  const corridor = findCorridor(asString(body.corridor));
  const findings = runDeterministicChecks(input, corridor);

  // 2. AI check second — only when the AI service is set up. Never blocks the answer.
  let aiUsed = false;
  let aiNote =
    "AI double-check is off for now. The 7 rules checks above are the full result.";
  if (aiIsConfigured()) {
    const aiFindings = await runAiCheck(input);
    if (aiFindings && aiFindings.length > 0) {
      findings.push(...aiFindings);
      aiUsed = true;
      aiNote = "AI check ran on the same details you pasted.";
    } else {
      aiNote =
        "The AI double-check could not run this time. The 7 rules checks above are the full result.";
    }
  }

  const summary = summarise(findings);

  // 3. Fix guide — one extra AI call, only when something needs a
  // fix. It fails soft: no guide, no error, findings still show.
  let fixGuide: FixGuide[] = [];
  const fixFindings = findings.filter((f) => f.result === "fix");
  if (fixFindings.length > 0) {
    const guides = await runFixGuide(input, fixFindings);
    if (guides) fixGuide = guides;
  }

  // 4. Log the check. A missing database never breaks the answer,
  // but failures are logged loudly and reported as saved:false.
  let saved = false;
  let checkId: string | null = null;
  if (supabaseIsConfigured()) {
    try {
      const client = getServiceClient();
      const { data: inserted, error } = await client!
        .from("checks")
        .insert({
          corridor: corridor.id,
          hs_code: input.hsCode || null,
          result: { summary, findings, input },
          email: email ?? null,
        })
        .select("id")
        .single();
      if (error) {
        console.error("checks insert failed:", error.code, error.message);
      } else {
        saved = true;
        checkId = (inserted?.id as string | undefined) ?? null;
      }
    } catch (err) {
      console.error("checks insert threw:", err);
    }
  } else {
    console.error("checks insert skipped: Supabase env vars missing");
  }

  const res = NextResponse.json({
    summary,
    findings,
    fixGuide,
    aiUsed,
    aiNote,
    corridor: corridor.id,
    saved,
    checkId,
    usage,
    guestFreeLeft: guestUsed === null ? null : Math.max(0, FREE_CHECKS - guestUsed),
  });
  if (guestUsed !== null) {
    const sig = createHash("sha256").update(`guest:${guestUsed}:${adminPassword()}`).digest("hex").slice(0, 16);
    res.cookies.set("jt-guest", `${guestUsed}.${sig}`, {
      httpOnly: true, sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: 365 * 24 * 60 * 60,
    });
  }
  return res;
}
