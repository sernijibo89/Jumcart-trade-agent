// Deterministic paperwork checks. No AI, no guessing, no invented values.
// Each check returns pass, flag, or fix in plain words.

import {
  AFCFTA_PARTIES,
  findHsCode,
  isAgroChapter,
  NIGERIA_GHANA,
  type Corridor,
} from "./corridors";

export type CheckResult = "pass" | "flag" | "fix";
export type Confidence = "high" | "medium" | "low";

// A one-tap fix for a finding: the corrected value, taken from the
// exporter's own numbers — never invented. The results page shows it
// as a "Use ..." button that fills the field and runs the check again.
export interface CheckSuggestion {
  field:
    | "hsCode"
    | "goodsDescription"
    | "packingExporterName"
    | "declaredValue"
    | "unitPrice"
    | "quantity";
  value: string;
  label: string;
}

export interface Finding {
  check: string;
  result: CheckResult;
  explanation: string;
  confidence: Confidence;
  source: "rules" | "ai";
  suggestion?: CheckSuggestion;
}

export interface ShipmentInput {
  exporterName: string;
  importerName: string;
  packingExporterName: string;
  goodsDescription: string;
  hsCode: string;
  declaredValue: string;
  currency: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  originCountry: string;
  destinationCountry: string;
  invoiceNumber: string;
  packingListRef: string;
}

export interface CheckSummary {
  verdict: string;
  passCount: number;
  flagCount: number;
  fixCount: number;
}

function clean(value: string): string {
  return value.trim();
}

function toNumber(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

export function runDeterministicChecks(
  input: ShipmentInput,
  corridor: Corridor = NIGERIA_GHANA,
): Finding[] {
  const findings: Finding[] = [];

  // 1. Missing fields — the basics must be there.
  const required: [string, string][] = [
    ["Exporter name", input.exporterName],
    ["Importer name", input.importerName],
    ["Goods description", input.goodsDescription],
    ["HS code", input.hsCode],
    ["Declared value", input.declaredValue],
    ["Quantity", input.quantity],
    ["Country of origin", input.originCountry],
    ["Destination country", input.destinationCountry],
  ];
  const missing = required.filter(([, value]) => !clean(value)).map(([name]) => name);
  if (missing.length > 0) {
    findings.push({
      check: "All key fields filled in",
      result: "fix",
      explanation: `These fields are empty: ${missing.join(", ")}. A broker cannot file a pack with empty fields.`,
      confidence: "high",
      source: "rules",
    });
  } else {
    findings.push({
      check: "All key fields filled in",
      result: "pass",
      explanation: "Every key field has a value.",
      confidence: "high",
      source: "rules",
    });
  }

  // 2. HS code format and plausibility. A real HS code has 6, 8, or
  // 10 digits. One exception: a 4-digit code that matches a heading
  // in our own product list (the goods dropdown fills a 4-digit
  // heading) is not a fix — the exporter did nothing wrong. It is a
  // flag: the heading is right, but the broker must give the full
  // 6-digit code before filing. Never invent a 6-digit code here.
  const hs = clean(input.hsCode).replace(/[^0-9]/g, "");
  if (!hs) {
    findings.push({
      check: "HS code",
      result: "fix",
      explanation: "No HS code given. Every shipment needs one, or customs will stop it.",
      confidence: "high",
      source: "rules",
    });
  } else if (hs.length !== 6 && hs.length !== 8 && hs.length !== 10) {
    const heading = hs.length === 4 ? findHsCode(hs) : undefined;
    if (heading) {
      const what = heading.description.charAt(0).toLowerCase() + heading.description.slice(1);
      findings.push({
        check: "HS code",
        result: "flag",
        explanation: `"${clean(input.hsCode)}" is the heading for ${what}. A full HS code has 6 digits — ask your broker for the 6-digit code for these goods before filing.`,
        confidence: "medium",
        source: "rules",
      });
    } else {
      findings.push({
        check: "HS code",
        result: "fix",
        explanation: `The HS code "${clean(input.hsCode)}" has ${hs.length} digits. A real HS code has 6, 8, or 10 digits.`,
        confidence: "high",
        source: "rules",
      });
    }
  } else {
    const chapter = hs.slice(0, 4);
    const knownOnCorridor = corridor.commonGoods.includes(chapter);
    if (knownOnCorridor) {
      const known = findHsCode(hs);
      findings.push({
        check: "HS code",
        result: "pass",
        explanation: `HS code ${known?.code ?? chapter} matches "${known?.description ?? "a common food and farm good"}" — a common food and farm good on this corridor.`,
        confidence: "high",
        source: "rules",
      });
    } else if (findHsCode(hs)) {
      findings.push({
        check: "HS code",
        result: "flag",
        explanation: `HS code ${hs} is a farm-goods code, but it is not in our common list for this corridor. Ask your broker to confirm it is the right code for these goods.`,
        confidence: "medium",
        source: "rules",
      });
    } else if (isAgroChapter(hs)) {
      findings.push({
        check: "HS code",
        result: "flag",
        explanation: `HS code ${hs} is a farm-goods code, but it is not in our common list for this corridor. Ask your broker to confirm it is the right code for these goods.`,
        confidence: "medium",
        source: "rules",
      });
    } else {
      findings.push({
        check: "HS code",
        result: "flag",
        explanation: `HS code ${hs} does not look like a food or farm good. If these goods are food or farm goods, the code may be wrong. Ask your broker to check it.`,
        confidence: "medium",
        source: "rules",
      });
    }
  }

  // 3. Origin rule for the selected corridor — AfCFTA, ECOWAS ETLS or
  // the EAC, whichever decides origin on this route (checked 29 Nov 2026).
  const scheme = corridor.originScheme ?? "afcfta";
  const schemeName =
    scheme === "etls" ? "ECOWAS ETLS" : scheme === "eac" ? "EAC" : "AfCFTA";
  const schemeMembers =
    scheme === "etls"
      ? "ECOWAS members"
      : scheme === "eac"
        ? "EAC members"
        : "AfCFTA members";
  const origin = clean(input.originCountry);
  const destination = clean(input.destinationCountry);
  if (origin && destination) {
    const originOk = AFCFTA_PARTIES.some(
      (p) => p.toLowerCase() === origin.toLowerCase(),
    );
    const destOk = AFCFTA_PARTIES.some(
      (p) => p.toLowerCase() === destination.toLowerCase(),
    );
    if (originOk && destOk) {
      if (corridor.commonGoods.includes(hs.slice(0, 4))) {
        const passLine =
          scheme === "etls"
            ? `${origin} and ${destination} are both ECOWAS members, and these goods are farm goods grown or harvested in the origin country. They should count as ${origin} goods under ETLS. Fresh, unprocessed farm goods need no origin certificate on this route — just a plant-health certificate. Your broker still confirms the exact rule before filing.`
            : scheme === "eac"
              ? `${origin} and ${destination} are both EAC members, and these goods are farm goods grown or harvested in the origin country. They should count as ${origin} goods under the EAC. Small loads of US$2,000 or less can use the free Simplified Certificate at the border. Your broker still confirms the exact rule before filing.`
              : `${origin} and ${destination} are both AfCFTA members, and these goods are farm goods grown or harvested in the origin country. They should count as ${origin} goods. Your broker still confirms the exact rule before filing.`;
        findings.push({
          check: `${schemeName} rules of origin`,
          result: "pass",
          explanation: passLine,
          confidence: "medium",
          source: "rules",
        });
      } else {
        findings.push({
          check: `${schemeName} rules of origin`,
          result: "flag",
          explanation: `${origin} and ${destination} are both ${schemeMembers}, but we could not confirm the origin rule for these goods from the HS code given. Your broker must check the exact rule for this product.`,
          confidence: "medium",
          source: "rules",
        });
      }
    } else {
      const outside = [!originOk ? origin : null, !destOk ? destination : null]
        .filter(Boolean)
        .join(" and ");
      findings.push({
        check: `${schemeName} rules of origin`,
        result: "flag",
        explanation: `${outside} is not on our ${schemeName} member list, so ${schemeName} trade terms may not apply to this shipment. Check with your broker.`,
        confidence: "medium",
        source: "rules",
      });
    }
  }

  // 4. Names must match between the invoice and the packing list.
  const invoiceName = clean(input.exporterName);
  const packingName = clean(input.packingExporterName);
  if (invoiceName && packingName) {
    if (invoiceName.toLowerCase() === packingName.toLowerCase()) {
      findings.push({
        check: "Names match on both documents",
        result: "pass",
        explanation: "The exporter name on the invoice matches the name on the packing list.",
        confidence: "high",
        source: "rules",
      });
    } else {
      findings.push({
        check: "Names match on both documents",
        result: "fix",
        explanation: `The invoice says "${invoiceName}" but the packing list says "${packingName}". The names must match exactly, or customs will hold the goods. Fix one of the documents.`,
        confidence: "high",
        source: "rules",
        // One tap fixes it: use the invoice name on the packing list.
        suggestion: {
          field: "packingExporterName",
          value: invoiceName,
          label: `"${invoiceName}" as the packing-list name`,
        },
      });
    }
  } else if (invoiceName && !packingName) {
    findings.push({
      check: "Names match on both documents",
      result: "flag",
      explanation: "No exporter name was given for the packing list, so we could not check that the names match. Add it and check again.",
      confidence: "high",
      source: "rules",
    });
  }

  // 5. Value and quantity must add up.
  const value = toNumber(input.declaredValue);
  const quantity = toNumber(input.quantity);
  const unitPrice = toNumber(input.unitPrice);
  if (value !== null && value <= 0) {
    findings.push({
      check: "Value and quantity add up",
      result: "fix",
      explanation: "The declared value is zero or less. A shipment must have a value above zero.",
      confidence: "high",
      source: "rules",
    });
  } else if (value !== null && quantity !== null && unitPrice !== null) {
    const expected = quantity * unitPrice;
    const diff = Math.abs(expected - value) / value;
    if (diff <= 0.02) {
      findings.push({
        check: "Value and quantity add up",
        result: "pass",
        explanation: `Unit price (${unitPrice}) times quantity (${quantity}) matches the declared value (${value}).`,
        confidence: "high",
        source: "rules",
      });
    } else {
      findings.push({
        check: "Value and quantity add up",
        result: "flag",
        explanation: `Unit price times quantity is ${expected.toLocaleString()}, but the declared value is ${value.toLocaleString()}. One of the three numbers is wrong. Check them with your broker.`,
        confidence: "high",
        source: "rules",
        // One tap fixes it: use quantity times unit price as the value.
        suggestion: {
          field: "declaredValue",
          value: String(expected),
          label: `${expected.toLocaleString()} as the declared value`,
        },
      });
    }
  } else if (value !== null && quantity !== null) {
    findings.push({
      check: "Value and quantity add up",
      result: "flag",
      explanation: "No unit price was given, so we could not check that the total value matches the quantity. Add the unit price and check again.",
      confidence: "medium",
      source: "rules",
    });
  }

  // 6. Currency must be one we expect on these corridors.
  const currency = clean(input.currency).toUpperCase();
  if (currency) {
    const knownCurrencies = ["NGN", "GHS", "USD", "EUR", "GBP", "KES", "ZAR", "UGX"];
    if (knownCurrencies.includes(currency)) {
      findings.push({
        check: "Currency",
        result: "pass",
        explanation: `${currency} is a normal currency for this corridor.`,
        confidence: "high",
        source: "rules",
      });
    } else {
      findings.push({
        check: "Currency",
        result: "flag",
        explanation: `${currency} is not a common currency for this corridor. Check that it is right, and that the invoice and packing list use the same currency.`,
        confidence: "medium",
        source: "rules",
      });
    }
  }

  // 7. Documents list for the corridor — the verified list from
  // lib/corridor-documents.ts (checked 29 Nov 2026).
  findings.push({
    check: `Documents for ${corridor.origin} to ${corridor.destination}`,
    result: "flag",
    explanation: `For this corridor you need: ${corridor.requiredDocuments.join("; ")}. This check cannot see your documents — answer the paper questions below the results, and for each paper you do not have we show the official site where to get it. Your broker must tick each one off before filing.`,
    confidence: "low",
    source: "rules",
  });

  return findings;
}

export function summarise(findings: Finding[]): CheckSummary {
  const passCount = findings.filter((f) => f.result === "pass").length;
  const flagCount = findings.filter((f) => f.result === "flag").length;
  const fixCount = findings.filter((f) => f.result === "fix").length;
  const verdict =
    fixCount > 0
      ? "Fix first — do not file this pack yet."
      : flagCount > 0
        ? "Check with your broker — a few things need a human look."
        : "Looks ready — your broker can do a final check and file.";
  return { verdict, passCount, flagCount, fixCount };
}
