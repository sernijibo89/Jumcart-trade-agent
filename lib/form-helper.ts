// Live form helper — pure logic, no AI, no guessing.
// The form on /check reads these as the user types, so a missing
// field or a wrong number is caught before the check runs, not after.

/** The form values the helper reads. A subset of the check form. */
export interface FormHelperValues {
  corridor: string;
  exporterName: string;
  importerName: string;
  packingExporterName: string;
  goodsDescription: string;
  hsCode: string;
  declaredValue: string;
  quantity: string;
  unitPrice: string;
  originCountry: string;
  destinationCountry: string;
}

export interface MissingField {
  label: string;
  why: string;
}

// The same 8 fields the rules check (check #1 in lib/checks.ts)
// needs. The "why" is one plain line each.
const REQUIRED: Array<{
  key: keyof FormHelperValues;
  label: string;
  why: string;
}> = [
  {
    key: "exporterName",
    label: "Exporter name",
    why: "The broker needs to know who is sending the goods.",
  },
  {
    key: "importerName",
    label: "Importer name",
    why: "The broker needs to know who receives the goods.",
  },
  {
    key: "goodsDescription",
    label: "Goods description",
    why: "The check needs to know what is in the pack.",
  },
  {
    key: "hsCode",
    label: "HS code",
    why: "Customs needs this code to clear the goods.",
  },
  {
    key: "declaredValue",
    label: "Declared value",
    why: "The duty is worked out from the value.",
  },
  {
    key: "quantity",
    label: "Quantity",
    why: "The check works out the value from quantity times unit price.",
  },
  {
    key: "originCountry",
    label: "Country of origin",
    why: "The origin rule depends on where the goods come from.",
  },
  {
    key: "destinationCountry",
    label: "Destination country",
    why: "The papers list depends on where the goods are going.",
  },
];

/** The required fields that are still empty, in form order. */
export function missingFields(values: FormHelperValues): MissingField[] {
  return REQUIRED.filter((f) => !values[f.key].trim()).map((f) => ({
    label: f.label,
    why: f.why,
  }));
}

function toNumber(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

export interface ValueMath {
  quantity: string;
  unitPrice: string;
  expected: number;
  declared: number;
  /** True when quantity times unit price matches the declared value. */
  matches: boolean;
}

/**
 * Quantity times unit price, against the declared value — the same
 * 2% tolerance the rules check uses. Returns null when any of the
 * three is empty, not a number, or zero or less: the missing-fields
 * panel (or the check itself) covers those cases.
 */
export function valueMath(values: FormHelperValues): ValueMath | null {
  const quantity = toNumber(values.quantity);
  const unitPrice = toNumber(values.unitPrice);
  const declared = toNumber(values.declaredValue);
  if (
    quantity === null ||
    unitPrice === null ||
    declared === null ||
    quantity <= 0 ||
    unitPrice <= 0 ||
    declared <= 0
  ) {
    return null;
  }
  const expected = quantity * unitPrice;
  const diff = Math.abs(expected - declared) / declared;
  return {
    quantity: values.quantity.trim(),
    unitPrice: values.unitPrice.trim(),
    expected,
    declared,
    matches: diff <= 0.02,
  };
}

export type NameMatch =
  | { state: "incomplete" }
  | { state: "match" }
  | { state: "mismatch"; invoice: string; packing: string };

/**
 * Do the two exporter names agree? Only answers when both are
 * filled — the missing-fields panel covers the rest. Compared the
 * same way the rules check does: case does not matter.
 */
export function nameMatch(values: FormHelperValues): NameMatch {
  const invoice = values.exporterName.trim();
  const packing = values.packingExporterName.trim();
  if (!invoice || !packing) return { state: "incomplete" };
  if (invoice.toLowerCase() === packing.toLowerCase()) {
    return { state: "match" };
  }
  return { state: "mismatch", invoice, packing };
}
