import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  generateShareToken,
  hashShareToken,
  isValidTokenFormat,
  parseExpiryDays,
  validateReportSnapshot,
  createSharedReport,
  resolveSharedReport,
  revokeSharedReport,
  cleanupExpiredSharedReports,
} from "@/lib/share-server";

const mockGetServiceClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getServiceClient: () => mockGetServiceClient(),
  supabaseIsConfigured: () => true,
}));

const VALID_REPORT = {
  id: "chk-1",
  date: "2026-12-26T10:00:00.000Z",
  corridor: "Nigeria → Ghana",
  goods: "Dried groundnuts",
  hsCode: "120242",
  verdict: "Looks ready — your broker can do a final check and file.",
  passCount: 6,
  flagCount: 1,
  fixCount: 0,
  findings: [
    { check: "HS code", result: "pass", explanation: "Valid agro HS code." },
  ],
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
};

describe("share-server token & validation helpers", () => {
  it("generates 43-char base64url tokens and distinct SHA-256 hashes", () => {
    const { token, tokenHash } = generateShareToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(tokenHash).toBe(hashShareToken(token));
    expect(token).not.toBe(tokenHash);

    const second = generateShareToken();
    expect(second.token).not.toBe(token);
  });

  it("validates token format strictly", () => {
    const { token } = generateShareToken();
    expect(isValidTokenFormat(token)).toBe(true);
    expect(isValidTokenFormat("short")).toBe(false);
    expect(isValidTokenFormat(`${token}!`)).toBe(false);
    expect(isValidTokenFormat("")).toBe(false);
  });

  it("normalizes expiry days to 7, 14, or 30 (default 14)", () => {
    expect(parseExpiryDays(7)).toBe(7);
    expect(parseExpiryDays(14)).toBe(14);
    expect(parseExpiryDays(30)).toBe(30);
    expect(parseExpiryDays(99)).toBe(14);
    expect(parseExpiryDays("7")).toBe(14);
    expect(parseExpiryDays(undefined)).toBe(14);
  });

  it("validates report snapshot and rejects oversized or malformed payloads", () => {
    const valid = validateReportSnapshot(VALID_REPORT);
    expect(valid).not.toBeNull();
    expect(valid?.goods).toBe("Dried groundnuts");

    expect(validateReportSnapshot(null)).toBeNull();
    expect(validateReportSnapshot({ goods: "missing required fields" })).toBeNull();

    const oversized = {
      ...VALID_REPORT,
      goods: "A".repeat(70 * 1024),
    };
    expect(validateReportSnapshot(oversized)).toBeNull();
  });
});

describe("share-server database operations", () => {
  beforeEach(() => {
    mockGetServiceClient.mockReset();
  });

  it("stores only token_hash (never raw token) and lowercased owner_email", async () => {
    let insertedRow: Record<string, unknown> | null = null;
    const single = vi.fn().mockResolvedValue({
      data: { id: "11111111-1111-1111-1111-111111111111", expires_at: "2027-01-09T00:00:00.000Z" },
      error: null,
    });
    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn((row: Record<string, unknown>) => {
      insertedRow = row;
      return { select };
    });
    mockGetServiceClient.mockReturnValue({
      from: vi.fn().mockReturnValue({ insert }),
    });

    const created = await createSharedReport({
      snapshot: VALID_REPORT as never,
      ownerEmail: "Exporter@Example.com",
      expiresInDays: 14,
    });

    expect(created).not.toBeNull();
    expect(insertedRow).not.toBeNull();
    expect(insertedRow!.owner_email).toBe("exporter@example.com");
    expect(insertedRow!.token_hash).toBe(hashShareToken(created!.token));
    expect(JSON.stringify(insertedRow)).not.toContain(created!.token);
  });

  it("rejects invalid token formats without querying Supabase", async () => {
    const result = await resolveSharedReport("not-a-valid-token");
    expect(result).toBeNull();
    expect(mockGetServiceClient).not.toHaveBeenCalled();
  });

  it("resolves valid token and increments view_count", async () => {
    const { token } = generateShareToken();
    const maybeSingle = vi.fn().mockResolvedValue({
      data: {
        id: "11111111-1111-1111-1111-111111111111",
        report_snapshot: VALID_REPORT,
        expires_at: "2027-01-09T00:00:00.000Z",
        revoked_at: null,
        view_count: 2,
        created_at: "2026-12-26T10:00:00.000Z",
      },
      error: null,
    });
    const updateEq = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn().mockReturnValue({ eq: updateEq });
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      gt: vi.fn().mockReturnValue({ maybeSingle }),
      update,
    };
    mockGetServiceClient.mockReturnValue({
      from: vi.fn().mockReturnValue(chain),
    });

    const resolved = await resolveSharedReport(token);
    expect(resolved).not.toBeNull();
    expect(resolved?.report.goods).toBe("Dried groundnuts");
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ view_count: 3 }),
    );
  });

  it("enforces owner_email on revocation and rejects invalid UUIDs", async () => {
    expect(await revokeSharedReport("bad-id", "owner@example.com")).toBe(false);
    expect(mockGetServiceClient).not.toHaveBeenCalled();

    const select = vi.fn().mockResolvedValue({ data: [], error: null });
    const isFn = vi.fn().mockReturnValue({ select });
    const eqOwner = vi.fn().mockReturnValue({ is: isFn });
    const eqId = vi.fn().mockReturnValue({ eq: eqOwner });
    const update = vi.fn().mockReturnValue({ eq: eqId });
    mockGetServiceClient.mockReturnValue({
      from: vi.fn().mockReturnValue({ update }),
    });

    const ok = await revokeSharedReport(
      "11111111-1111-1111-1111-111111111111",
      "other@example.com",
    );
    expect(ok).toBe(false);
    expect(eqOwner).toHaveBeenCalledWith("owner_email", "other@example.com");
  });

  it("cleanupExpiredSharedReports deletes with 24-hour grace period cutoff", async () => {
    const select = vi.fn().mockResolvedValue({
      data: [{ id: "1" }, { id: "2" }],
      error: null,
    });
    const lt = vi.fn().mockReturnValue({ select });
    const del = vi.fn().mockReturnValue({ lt });
    mockGetServiceClient.mockReturnValue({
      from: vi.fn().mockReturnValue({ delete: del }),
    });

    const before = Date.now() - 24 * 60 * 60 * 1000;
    const deleted = await cleanupExpiredSharedReports();
    expect(deleted).toBe(2);
    expect(lt).toHaveBeenCalledWith("expires_at", expect.any(String));
    const cutoffArg = Date.parse(lt.mock.calls[0][1] as string);
    expect(cutoffArg).toBeGreaterThanOrEqual(before - 1000);
    expect(cutoffArg).toBeLessThanOrEqual(Date.now() - 24 * 60 * 60 * 1000 + 1000);
  });
});
