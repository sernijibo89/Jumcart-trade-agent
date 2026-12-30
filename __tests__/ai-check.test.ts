import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { Finding, ShipmentInput } from "@/lib/checks";

const mockCreate = vi.fn();
vi.mock("groq-sdk", () => ({
  default: class MockGroq {
    chat = { completions: { create: mockCreate } };
  },
}));

import { aiIsConfigured, runAiCheck, runFixGuide } from "@/lib/ai-check";

const INPUT: ShipmentInput = {
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
  packingExporterName: "Green Harvest Trading Co",
  goodsDescription: "Dried groundnuts",
  hsCode: "120242",
  declaredValue: "12500",
  currency: "USD",
  quantity: "25000",
  unit: "kg",
  unitPrice: "0.50",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
  invoiceNumber: "INV-2026-014",
  packingListRef: "PL-2026-014",
};

describe("lib/ai-check (Groq fail-soft & schema validation)", () => {
  const origKey = process.env.GROQ_API_KEY;

  beforeEach(() => {
    mockCreate.mockReset();
  });

  afterEach(() => {
    process.env.GROQ_API_KEY = origKey;
  });

  it("returns null immediately when GROQ_API_KEY is unset", async () => {
    process.env.GROQ_API_KEY = "";
    expect(aiIsConfigured()).toBe(false);
    expect(await runAiCheck(INPUT)).toBeNull();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("parses valid Groq JSON findings with source='ai'", async () => {
    process.env.GROQ_API_KEY = "gsk-test-key";
    mockCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              findings: [
                {
                  check: "Goods vs HS code",
                  result: "pass",
                  explanation: "Dried groundnuts match HS 1202.",
                  confidence: "high",
                },
              ],
            }),
          },
        },
      ],
    });

    const res = await runAiCheck(INPUT);
    expect(res).toEqual([
      {
        check: "Goods vs HS code",
        result: "pass",
        explanation: "Dried groundnuts match HS 1202.",
        confidence: "high",
        source: "ai",
      },
    ]);
  });

  it("fails soft (returns null) on API error, timeout, or invalid JSON", async () => {
    process.env.GROQ_API_KEY = "gsk-test-key";
    mockCreate.mockRejectedValueOnce(new Error("AbortError: timeout"));
    expect(await runAiCheck(INPUT)).toBeNull();

    mockCreate.mockResolvedValueOnce({
      choices: [{ message: { content: "{not-valid-json" } }],
    });
    expect(await runAiCheck(INPUT)).toBeNull();
  });

  it("runFixGuide drops hallucinated guides that do not match real fix findings", async () => {
    process.env.GROQ_API_KEY = "gsk-test-key";
    const fixes: Finding[] = [
      {
        check: "Names match on both documents",
        result: "fix",
        explanation: "Names differ.",
        confidence: "high",
        source: "rules",
      },
    ];

    mockCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              guides: [
                {
                  check: "Names match on both documents",
                  steps: ["Use Green Harvest Agro Ltd on the packing list."],
                },
                {
                  check: "Invented Check Name",
                  steps: ["Should be dropped."],
                },
              ],
            }),
          },
        },
      ],
    });

    const guides = await runFixGuide(INPUT, fixes);
    expect(guides).toEqual([
      {
        check: "Names match on both documents",
        steps: ["Use Green Harvest Agro Ltd on the packing list."],
      },
    ]);
  });
});
