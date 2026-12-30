// Read shipment details out of OCR text (from a photo or PDF of an
// invoice or packing list). Pure functions — no DOM, no network.
// Never invents a value: a weak match is reported as missing, not
// guessed. Only fields the parser is sure about are filled.

import { PRODUCTS } from "./products";

export interface ExtractedFields {
  exporterName?: string;
  importerName?: string;
  packingExporterName?: string;
  goodsDescription?: string;
  hsCode?: string;
  declaredValue?: string;
  currency?: string;
  quantity?: string;
  unit?: string;
  unitPrice?: string;
  invoiceNumber?: string;
  packingListRef?: string;
}

export interface ExtractResult {
  fields: Partial<ExtractedFields>;
  /** Plain-word labels of what was found, in a fixed order. */
  found: string[];
  /** Plain-word labels of what was not found, in a fixed order. */
  missing: string[];
}

export const FIELD_LABELS: Record<keyof ExtractedFields, string> = {
  invoiceNumber: "Invoice number",
  packingListRef: "Packing list number",
  exporterName: "Exporter name",
  importerName: "Importer name",
  goodsDescription: "Goods",
  hsCode: "HS code",
  declaredValue: "Declared value",
  currency: "Currency",
  quantity: "Quantity",
  unit: "Unit",
  unitPrice: "Unit price",
  packingExporterName: "Packing-list exporter name",
};

const FIELD_ORDER: (keyof ExtractedFields)[] = [
  "invoiceNumber",
  "packingListRef",
  "exporterName",
  "importerName",
  "goodsDescription",
  "hsCode",
  "declaredValue",
  "currency",
  "quantity",
  "unit",
  "unitPrice",
];

const UNITS: { words: string[]; form: string }[] = [
  { words: ["kg", "kgs", "kilogram", "kilograms", "kilogramme", "kilogrammes"], form: "kg" },
  { words: ["tonne", "tonnes", "ton", "tons", "metric ton", "metric tons"], form: "tonnes" },
  { words: ["bag", "bags"], form: "bags" },
  { words: ["carton", "cartons"], form: "cartons" },
  { words: ["piece", "pieces", "pcs", "pc"], form: "pieces" },
  { words: ["litre", "litres", "liter", "liters"], form: "litres" },
];

const CURRENCIES: { words: string[]; form: string }[] = [
  { words: ["usd", "us$", "us dollars", "dollars"], form: "USD" },
  { words: ["ngn", "naira", "₦"], form: "NGN" },
  { words: ["ghs", "gh₵", "cedis", "ghana cedis"], form: "GHS" },
  { words: ["kes", "ksh", "kenya shillings"], form: "KES" },
  { words: ["zar", "rand"], form: "ZAR" },
];

function cleanNumber(raw: string): string {
  return raw.replace(/,/g, "").replace(/^\.|\.$/g, "");
}

function linesOf(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 0);
}

/** A name read from a document: letters, at least 3 characters, no
 * email, phone or address fragment. Returns null when it looks wrong. */
function cleanName(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let name = raw
    .replace(/^[|:;•\-–—\s]+/, "")
    .replace(/[|:;•,.\s]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
  // A name line often continues with an address after a comma —
  // keep the company name, drop the address.
  name = name.split(",")[0].trim();
  if (name.length < 3 || name.length > 80) return undefined;
  if (!/[A-Za-z]/.test(name)) return undefined;
  if (/@/.test(name)) return undefined;
  if (/^\+?\d[\d\s\-()]{6,}$/.test(name)) return undefined;
  if (
    /\b(street|road|avenue|ave\.?|p\.?\s*o\.?\s*box|tel|phone|email|website|www\.)\b/i.test(
      name,
    )
  ) {
    return undefined;
  }
  // Never treat another document field label (e.g. "HS Code: 999999") as a company name.
  if (
    /^(hs\s*code|h\.?\s*s\.?|invoice|packing\s*list|quantity|qty|unit\s*price|declared\s*value|grand\s*total|total|goods|exporter|importer|consignee|shipper|seller|supplier|buyer|bill\s*to)\s*[:\-]/i.test(
      name,
    )
  ) {
    return undefined;
  }
  return name;
}

function findCurrency(text: string): string | undefined {
  const lower = ` ${text.toLowerCase()} `;
  for (const c of CURRENCIES) {
    for (const w of c.words) {
      if (lower.includes(` ${w} `) || lower.includes(` ${w},`) || lower.includes(`(${w})`)) {
        return c.form;
      }
    }
  }
  // A bare $ on its own means US dollars on African trade papers,
  // and ₦ anywhere means Naira.
  if (/\$\s*\d/.test(text)) return "USD";
  if (/₦/.test(text)) return "NGN";
  return undefined;
}

function findInvoiceNumber(text: string): string | undefined {
  const patterns = [
    /invoice\s*(?:no\.?|number|#)\s*[:#]?\s*([A-Za-z0-9][A-Za-z0-9\-/]{2,24})/i,
    /\b(INV[-\s]?\d[\w\-/]{1,20})/i,
    /\binvoice\s*[:#]\s*([A-Za-z0-9][A-Za-z0-9\-/]{2,24})/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m && m[1]) {
      const value = m[1].replace(/[^A-Za-z0-9\-/]+$/, "").trim();
      if (value.length >= 3 && /\d/.test(value)) return value;
    }
  }
  return undefined;
}

function findPackingListRef(text: string): string | undefined {
  const patterns = [
    /packing\s*list\s*(?:no\.?|number|ref\.?|#)\s*[:#]?\s*([A-Za-z0-9][A-Za-z0-9\-/]{2,24})/i,
    /\b(PL[-\s]?\d[\w\-/]{1,20})/i,
    /\bpacking\s*list\s*[:#]\s*([A-Za-z0-9][A-Za-z0-9\-/]{2,24})/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m && m[1]) {
      const value = m[1].replace(/[^A-Za-z0-9\-/]+$/, "").trim();
      if (value.length >= 3 && /\d/.test(value)) return value;
    }
  }
  return undefined;
}

function findHsCode(text: string): string | undefined {
  const m = text.match(/\bH\.?\s*S\.?\s*(?:code)?\s*[:#]?\s*([\d\s.]{4,14})/i);
  if (!m || !m[1]) return undefined;
  const digits = m[1].replace(/[^0-9]/g, "");
  if (digits.length < 4 || digits.length > 10) return undefined;
  // The first 4 digits must be a real heading we know — otherwise the
  // number is probably a phone number or a reference, not an HS code.
  const code4 = digits.slice(0, 4);
  const known = PRODUCTS.some((p) => p.hs === code4);
  if (!known) return undefined;
  return digits;
}

function findGoodsForHs(hsCode: string): string | undefined {
  const code4 = hsCode.slice(0, 4);
  const matches = PRODUCTS.filter((p) => p.hs === code4);
  // Only fill the goods when exactly one product carries this code.
  // Several goods can share one code — guessing between them would
  // put the wrong goods on the form.
  if (matches.length === 1) return matches[0].name;
  return undefined;
}

/** The money line: the biggest total on the page. Prefers a line that
 * says "grand total", then "total", then "value" / "amount". */
function findDeclaredValue(
  text: string,
): { value: string; currency?: string } | undefined {
  const lines = linesOf(text);
  const scored: { line: string; score: number }[] = [];
  for (const line of lines) {
    const lower = line.toLowerCase();
    let score = 0;
    if (/\bgrand\s*total\b/.test(lower)) score = 3;
    else if (/\btotal\s*(?:amount|value|payable)?\b/.test(lower)) score = 2;
    else if (/\bdeclared\s*value\b/.test(lower)) score = 2;
    else if (/\btotal\b/.test(lower)) score = 1;
    else if (/\bamount\b/.test(lower)) score = 1;
    if (score > 0) scored.push({ line, score });
  }
  scored.sort((a, b) => b.score - a.score);
  for (const { line } of scored) {
    // Currency word or symbol, then a number — or the other way round.
    const m =
      line.match(
        /(USD|NGN|GHS|KES|ZAR|US\$|\$|₦)\s*([0-9][0-9,]*\.?\d{0,2})/i,
      ) ||
      line.match(/([0-9][0-9,]*\.?\d{0,2})\s*(USD|NGN|GHS|KES|ZAR|US\$|\$|₦)/i);
    if (m) {
      const num = m[1].match(/^[0-9]/) ? m[1] : m[2];
      const cur = m[1].match(/^[0-9]/) ? m[2] : m[1];
      const value = cleanNumber(num);
      const amount = parseFloat(value);
      if (Number.isFinite(amount) && amount > 0) {
        const currency = findCurrency(cur) ?? findCurrency(line);
        return { value, currency };
      }
      continue;
    }
    // Last resort: a bare number on a total line, when the line says
    // nothing about weight, pieces or counts (those are quantities,
    // not money — "Total items: 3" is not a value).
    if (
      /\b(kg|kgs|tonnes?|bags?|cartons?|pieces?|pcs|items?|qty|quantity)\b/i.test(
        line,
      )
    ) {
      continue;
    }
    const bare = line.match(/([0-9][0-9,]*\.?\d{0,2})/g);
    if (!bare) continue;
    const value = cleanNumber(bare[bare.length - 1]);
    const amount = parseFloat(value);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    return { value, currency: findCurrency(line) };
  }
  return undefined;
}

function findQuantityAndUnit(
  text: string,
): { quantity: string; unit: string } | undefined {
  const lines = linesOf(text);
  const unitWords = UNITS.flatMap((u) => u.words).join("|");
  const pattern = new RegExp(
    `(\\d[\\d,]*\\.?\\d*)\\s*(${unitWords})\\b`,
    "i",
  );
  const quantityLines = lines.filter((l) =>
    /\b(quantity|qty|net\s*weight|gross\s*weight|weight|packages?)\b/i.test(l),
  );
  const candidates = [...quantityLines, ...lines];
  for (const line of candidates) {
    const m = line.match(pattern);
    if (!m) continue;
    const quantity = cleanNumber(m[1]);
    if (!Number.isFinite(parseFloat(quantity)) || parseFloat(quantity) <= 0) {
      continue;
    }
    const word = m[2].toLowerCase();
    const unit = UNITS.find((u) => u.words.includes(word));
    if (!unit) continue;
    return { quantity, unit: unit.form };
  }
  return undefined;
}

function findUnitPrice(text: string): string | undefined {
  const lines = linesOf(text);
  for (const line of lines) {
    if (!/\bunit\s*price\b|\bprice\s*per\b/i.test(line)) continue;
    // The price is the last number on the line — an earlier number
    // is usually a quantity ("per 25 kg").
    const numbers = line.match(/([0-9][0-9,]*\.?\d{0,2})/g);
    if (!numbers) continue;
    const value = cleanNumber(numbers[numbers.length - 1]);
    if (Number.isFinite(parseFloat(value)) && parseFloat(value) > 0) {
      return value;
    }
  }
  return undefined;
}

function findNameAfterLabel(
  text: string,
  labels: string[],
): string | undefined {
  const lines = linesOf(text);
  const labelPattern = new RegExp(
    `^\\s*(${labels.join("|")})\\s*[:\\-]\\s*(.*)$`,
    "i",
  );
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(labelPattern);
    if (!m) continue;
    // The name is on the same line, or on the next line only when the
    // label line has no value after the colon/dash.
    if (m[2].trim()) {
      const sameLine = cleanName(m[2]);
      if (sameLine) return sameLine;
      continue;
    }
    const nextLine = cleanName(lines[i + 1]);
    if (nextLine) return nextLine;
  }
  return undefined;
}

export function extractShipmentFields(text: string): ExtractResult {
  const fields: Partial<ExtractedFields> = {};
  if (!text || !text.trim()) {
    return {
      fields,
      found: [],
      missing: FIELD_ORDER.map((k) => FIELD_LABELS[k]),
    };
  }

  const invoiceNumber = findInvoiceNumber(text);
  if (invoiceNumber) fields.invoiceNumber = invoiceNumber;

  const packingListRef = findPackingListRef(text);
  if (packingListRef) fields.packingListRef = packingListRef;

  const exporterName = findNameAfterLabel(text, [
    "exporter",
    "shipper",
    "seller",
    "supplier",
  ]);
  if (exporterName) fields.exporterName = exporterName;

  const importerName = findNameAfterLabel(text, [
    "importer",
    "consignee",
    "buyer",
    "bill to",
  ]);
  if (importerName) fields.importerName = importerName;

  // On a packing list, the shipper/exporter is the packing-list name.
  if (exporterName && /packing\s*list/i.test(text)) {
    fields.packingExporterName = exporterName;
  }

  const hsCode = findHsCode(text);
  if (hsCode) {
    fields.hsCode = hsCode;
    const goods = findGoodsForHs(hsCode);
    if (goods) fields.goodsDescription = goods;
  }

  const declared = findDeclaredValue(text);
  if (declared) {
    fields.declaredValue = declared.value;
    if (declared.currency) fields.currency = declared.currency;
  }

  const qty = findQuantityAndUnit(text);
  if (qty) {
    fields.quantity = qty.quantity;
    fields.unit = qty.unit;
  }

  const unitPrice = findUnitPrice(text);
  if (unitPrice) fields.unitPrice = unitPrice;

  const found: string[] = [];
  const missing: string[] = [];
  for (const key of FIELD_ORDER) {
    if (fields[key] !== undefined) found.push(FIELD_LABELS[key]);
    else missing.push(FIELD_LABELS[key]);
  }
  // The packing-list name is only shown when it was read; it is not
  // counted as missing when the document is an invoice, not a list.
  if (fields.packingExporterName !== undefined) {
    found.push(FIELD_LABELS.packingExporterName);
  }

  return { fields, found, missing };
}
