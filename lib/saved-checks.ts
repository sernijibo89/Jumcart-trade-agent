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
  declaredValue?: string;
  currency?: string;
  invoiceNumber?: string;
  packingListRef?: string;
  originCountry?: string;
  destinationCountry?: string;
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
    isOptionalString(v, "declaredValue") &&
    isOptionalString(v, "currency") &&
    isOptionalString(v, "invoiceNumber") &&
    isOptionalString(v, "packingListRef") &&
    isOptionalString(v, "originCountry") &&
    isOptionalString(v, "destinationCountry")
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
): void {
  if (typeof window === "undefined") return;
  try {
    const next: SavedCheck = {
      ...check,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
    };
    const list = [next, ...loadSavedChecks()].slice(0, MAX_SAVED);
    window.localStorage.setItem(SAVED_CHECKS_KEY, JSON.stringify(list));
  } catch {
    // A full or blocked browser store must never break the check.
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
