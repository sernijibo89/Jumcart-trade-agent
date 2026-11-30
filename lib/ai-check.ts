// AI paperwork check via Groq. Runs ONLY when GROQ_API_KEY is set.
// Strict JSON output, temperature 0, 4-second timeout.
// The AI never invents values — it only reads what the user pasted.

import Groq from "groq-sdk";
import type {
  CheckResult,
  Confidence,
  Finding,
  ShipmentInput,
} from "./checks";

const MODEL = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = [
  "You are a careful trade paperwork checker for African exports.",
  "You only read what the user pasted. You never invent values, names,",
  "codes, or prices. If something is missing, say so.",
  "Check the goods description against the HS code, and check the names,",
  "values, quantities, and countries for mismatches.",
  "Write every explanation in simple, plain English.",
  "Return only the JSON object described by the schema.",
].join(" ");

export function aiIsConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

export async function runAiCheck(
  input: ShipmentInput,
): Promise<Finding[] | null> {
  if (!aiIsConfigured()) return null;

  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const userText = [
    `Exporter (invoice): ${input.exporterName || "not given"}`,
    `Exporter (packing list): ${input.packingExporterName || "not given"}`,
    `Importer: ${input.importerName || "not given"}`,
    `Goods: ${input.goodsDescription || "not given"}`,
    `HS code: ${input.hsCode || "not given"}`,
    `Declared value: ${input.declaredValue || "not given"} ${input.currency || ""}`,
    `Quantity: ${input.quantity || "not given"} ${input.unit || ""}`,
    `Unit price: ${input.unitPrice || "not given"}`,
    `Origin country: ${input.originCountry || "not given"}`,
    `Destination country: ${input.destinationCountry || "not given"}`,
    `Invoice number: ${input.invoiceNumber || "not given"}`,
    `Packing list ref: ${input.packingListRef || "not given"}`,
  ].join("\n");

  try {
    const completion = await client.chat.completions.create(
      {
        model: MODEL,
        temperature: 0,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userText },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "trade_check",
            strict: true,
            schema: {
              type: "object",
              properties: {
                findings: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      check: { type: "string" },
                      result: {
                        type: "string",
                        enum: ["pass", "flag", "fix"],
                      },
                      explanation: { type: "string" },
                      confidence: {
                        type: "string",
                        enum: ["high", "medium", "low"],
                      },
                    },
                    required: ["check", "result", "explanation", "confidence"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["findings"],
              additionalProperties: false,
            },
          },
        },
      },
      { signal: AbortSignal.timeout(4000) },
    );

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !Array.isArray((parsed as { findings?: unknown }).findings)
    ) {
      return null;
    }
    const findings: Finding[] = (parsed as { findings: unknown[] }).findings
      .filter((f): f is Record<string, unknown> => typeof f === "object" && f !== null)
      .map((f) => {
        const result: CheckResult =
          f.result === "pass" || f.result === "flag" || f.result === "fix"
            ? f.result
            : "flag";
        const confidence: Confidence =
          f.confidence === "high" || f.confidence === "medium" || f.confidence === "low"
            ? f.confidence
            : "medium";
        return {
          check: String(f.check ?? "AI check"),
          result,
          explanation: String(f.explanation ?? "No explanation given."),
          confidence,
          source: "ai" as const,
        };
      });
    return findings;
  } catch {
    // Timeout, no key, bad key, or bad output: the rules check still stands.
    return null;
  }
}

// The fix guide — "how to fix it", in plain steps, for each finding
// that needs a fix. One extra AI call per check, only when at least
// one fix exists. It fails soft: on any failure it returns null and
// the findings simply show without a guide — no error on the page.
// The guide never invents a number, code, value, name, or document
// reference. It only uses the values the user pasted and what the
// checks computed. It never guesses a 6-digit HS code.

export interface FixGuide {
  check: string;
  steps: string[];
}

const FIX_GUIDE_SYSTEM_PROMPT = [
  "You are a careful trade paperwork helper for African exports.",
  "You only use the values the user pasted and the problems listed.",
  "You never invent numbers, codes, values, names, or document",
  "references. If a step needs a value the user did not give, say so",
  "plainly — for example, 'Add the number from your invoice' — and",
  "never make one up.",
  "For each problem, give 2 to 4 short steps in simple, plain English.",
  "Each step tells the exporter exactly what to change, using the",
  "values given. Never guess a 6-digit HS code — if the code is wrong",
  "or short, tell them to ask their broker for the right code.",
  "Return only the JSON object described by the schema.",
].join(" ");

export async function runFixGuide(
  input: ShipmentInput,
  fixes: Finding[],
): Promise<FixGuide[] | null> {
  if (!aiIsConfigured() || fixes.length === 0) return null;

  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const userText = [
    `Exporter (invoice): ${input.exporterName || "not given"}`,
    `Exporter (packing list): ${input.packingExporterName || "not given"}`,
    `Importer: ${input.importerName || "not given"}`,
    `Goods: ${input.goodsDescription || "not given"}`,
    `HS code: ${input.hsCode || "not given"}`,
    `Declared value: ${input.declaredValue || "not given"} ${input.currency || ""}`,
    `Quantity: ${input.quantity || "not given"} ${input.unit || ""}`,
    `Unit price: ${input.unitPrice || "not given"}`,
    `Origin country: ${input.originCountry || "not given"}`,
    `Destination country: ${input.destinationCountry || "not given"}`,
    `Invoice number: ${input.invoiceNumber || "not given"}`,
    `Packing list ref: ${input.packingListRef || "not given"}`,
    "",
    "Problems to fix:",
    ...fixes.map((f) => `- ${f.check}: ${f.explanation}`),
  ].join("\n");

  try {
    const completion = await client.chat.completions.create(
      {
        model: MODEL,
        temperature: 0,
        messages: [
          { role: "system", content: FIX_GUIDE_SYSTEM_PROMPT },
          { role: "user", content: userText },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "fix_guide",
            strict: true,
            schema: {
              type: "object",
              properties: {
                guides: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      check: { type: "string" },
                      steps: {
                        type: "array",
                        items: { type: "string" },
                      },
                    },
                    required: ["check", "steps"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["guides"],
              additionalProperties: false,
            },
          },
        },
      },
      { signal: AbortSignal.timeout(4000) },
    );

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !Array.isArray((parsed as { guides?: unknown }).guides)
    ) {
      return null;
    }
    // Keep only guides that match a real fix finding, with 1–4
    // non-empty steps. Anything else is dropped, never shown.
    const fixNames = new Set(fixes.map((f) => f.check));
    const guides: FixGuide[] = [];
    for (const g of (parsed as { guides: unknown[] }).guides) {
      if (typeof g !== "object" || g === null) continue;
      const check = String((g as Record<string, unknown>).check ?? "");
      if (!fixNames.has(check)) continue;
      const steps = ((g as Record<string, unknown>).steps as unknown[])
        .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
        .map((s) => s.trim())
        .slice(0, 4);
      if (steps.length === 0) continue;
      guides.push({ check, steps });
    }
    return guides.length > 0 ? guides : null;
  } catch {
    // Timeout, no key, bad key, or bad output: no guide, no error.
    return null;
  }
}
