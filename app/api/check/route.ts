import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { aiIsConfigured, runAiCheck, runFixGuide, type FixGuide } from "@/lib/ai-check";
import { runDeterministicChecks, summarise, type ShipmentInput } from "@/lib/checks";
import { findCorridor } from "@/lib/corridors";
import { getServiceClient, supabaseIsConfigured } from "@/lib/supabase";

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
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
  if (supabaseIsConfigured()) {
    try {
      const client = getServiceClient();
      const { error } = await client!.from("checks").insert({
        corridor: corridor.id,
        hs_code: input.hsCode || null,
        result: { summary, findings },
      });
      if (error) {
        console.error("checks insert failed:", error.code, error.message);
      } else {
        saved = true;
      }
    } catch (err) {
      console.error("checks insert threw:", err);
    }
  } else {
    console.error("checks insert skipped: Supabase env vars missing");
  }

  return NextResponse.json({
    summary,
    findings,
    fixGuide,
    aiUsed,
    aiNote,
    corridor: corridor.id,
    saved,
  });
}
