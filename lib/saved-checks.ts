// "My checks" — the user's own check history, saved in this browser only.
// No account, no database. When accounts arrive, this moves to the server.
// Kept to the last 20 checks.

export interface SavedFinding {
  check: string;
  result: "pass" | "flag" | "fix";
  explanation: string;
}

export interface SavedCheck {
  id: string;
  date: string; // ISO date string
  corridor: string; // e.g. "Nigeria → Ghana"
  goods: string;
  hsCode: string;
  verdict: string;
  passCount: number;
  flagCount: number;
  fixCount: number;
  // Findings are saved from v0.8.2. Older checks have no findings —
  // they still load, and the report says so plainly.
  findings?: SavedFinding[];
  // Shipment details, saved from v0.8.3. Older checks have none —
  // they still load, and the report shows "—" for missing values.
  exporterName?: string;
  importerName?: string;
  quantity?: string;
  unit?: string;
  unitPrice?: string;
  packingExporterName?: string;
  declaredValue?: string;
  currency?: string;
  invoiceNumber?: string;
  packingListRef?: string;
  originCountry?: string;
  destinationCountry?: string;
  // Date the pack got stuck at the border (YYYY-MM-DD), typed by the
  // user on the results page. Empty when the pack is not stuck.
  stuckSince?: string;
  // True once the fixed papers were made for this check.
  fixedPapers?: boolean;
}

export const SAVED_CHECKS_KEY = "jumcart-trade-checks";
const MAX_SAVED = 20;

function isSavedFinding(value: unknown): value is SavedFinding {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.check === "string" &&
    (v.result === "pass" || v.result === "flag" || v.result === "fix") &&
    typeof v.explanation === "string"
  );
}

function isOptionalString(value: Record<string, unknown>, key: string): boolean {
  return value[key] === undefined || typeof value[key] === "string";
}

function isOptionalBoolean(value: Record<string, unknown>, key: string): boolean {
  return value[key] === undefined || typeof value[key] === "boolean";
}

export function isSavedCheck(value: unknown): value is SavedCheck {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.date === "string" &&
    typeof v.corridor === "string" &&
    typeof v.goods === "string" &&
    typeof v.hsCode === "string" &&
    typeof v.verdict === "string" &&
    typeof v.passCount === "number" &&
    typeof v.flagCount === "number" &&
    typeof v.fixCount === "number" &&
    (v.findings === undefined ||
      (Array.isArray(v.findings) &&
        v.findings.every(isSavedFinding))) &&
    isOptionalString(v, "exporterName") &&
    isOptionalString(v, "importerName") &&
    isOptionalString(v, "quantity") &&
    isOptionalString(v, "unit") &&
    isOptionalString(v, "unitPrice") &&
    isOptionalString(v, "packingExporterName") &&
    isOptionalString(v, "declaredValue") &&
    isOptionalString(v, "currency") &&
    isOptionalString(v, "invoiceNumber") &&
    isOptionalString(v, "packingListRef") &&
    isOptionalString(v, "originCountry") &&
    isOptionalString(v, "destinationCountry") &&
    isOptionalString(v, "stuckSince") &&
    isOptionalBoolean(v, "fixedPapers")
  );
}

export function loadSavedChecks(): SavedCheck[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_CHECKS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedCheck);
  } catch {
    return [];
  }
}

export function saveCheck(
  check: Omit<SavedCheck, "id" | "date">,
): SavedCheck | null {
  if (typeof window === "undefined") return null;
  try {
    const next: SavedCheck = {
      ...check,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
    };
    const list = [next, ...loadSavedChecks()].slice(0, MAX_SAVED);
    window.localStorage.setItem(SAVED_CHECKS_KEY, JSON.stringify(list));
    return next;
  } catch {
    // A full or blocked browser store must never break the check.
    return null;
  }
}

/** Patch one saved check (stuck date, fixed-papers flag). Returns
 * false when the check was not found or could not be saved. */
export function updateSavedCheck(
  id: string,
  patch: Partial<Pick<SavedCheck, "stuckSince" | "fixedPapers">>,
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const list = loadSavedChecks();
    let found = false;
    const next = list.map((c) => {
      if (c.id !== id) return c;
      found = true;
      return { ...c, ...patch };
    });
    if (!found) return false;
    window.localStorage.setItem(SAVED_CHECKS_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedChecks(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SAVED_CHECKS_KEY);
  } catch {
    // Ignore — clearing history is never critical.
  }
}
