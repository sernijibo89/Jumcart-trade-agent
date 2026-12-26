import { describe, expect, it, vi, beforeEach } from "vitest";

const mockCookieValue = vi.fn<() => string>();
vi.mock("next/headers", () => ({
  cookies: () => ({
    get: () => ({ value: mockCookieValue() }),
  }),
}));

const mockEmailForUserToken = vi.fn();
vi.mock("@/lib/auth", () => ({
  SESSION_COOKIE: "jt-auth",
  emailForUserToken: (t: string) => mockEmailForUserToken(t),
}));

const mockCreateSharedReport = vi.fn();
const mockResolveSharedReport = vi.fn();
const mockRevokeSharedReport = vi.fn();
const mockListOwnerSharedReports = vi.fn();
vi.mock("@/lib/share-server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/share-server")>(
    "@/lib/share-server",
  );
  return {
    ...actual,
    createSharedReport: (...args: unknown[]) => mockCreateSharedReport(...args),
    resolveSharedReport: (...args: unknown[]) => mockResolveSharedReport(...args),
    revokeSharedReport: (...args: unknown[]) => mockRevokeSharedReport(...args),
    listOwnerSharedReports: (...args: unknown[]) => mockListOwnerSharedReports(...args),
  };
});

vi.mock("@/lib/supabase", () => ({
  supabaseIsConfigured: () => true,
  getServiceClient: () => null,
}));

import { POST as createShare, GET as listShares } from "@/app/api/share/route";
import { GET as getPublicShare } from "@/app/api/share/[token]/route";
import { DELETE as revokeShare } from "@/app/api/share/revoke/[id]/route";

const VALID_REPORT = {
  id: "chk-1",
  date: "2026-12-26T10:00:00.000Z",
  corridor: "Nigeria → Ghana",
  goods: "Dried groundnuts",
  hsCode: "120242",
  verdict: "Looks ready",
  passCount: 6,
  flagCount: 1,
  fixCount: 0,
};

describe("Share API routes security & authorization", () => {
  beforeEach(() => {
    mockCookieValue.mockReturnValue("");
    mockEmailForUserToken.mockReturnValue(null);
    mockCreateSharedReport.mockReset();
    mockResolveSharedReport.mockReset();
    mockRevokeSharedReport.mockReset();
    mockListOwnerSharedReports.mockReset();
  });

  it("POST /api/share rejects unauthenticated requests with 401", async () => {
    const req = new Request("http://localhost:3000/api/share", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({ report: VALID_REPORT }),
    });
    const res = await createShare(req);
    expect(res.status).toBe(401);
  });

  it("POST /api/share derives ownerEmail from session and ignores spoofed ownerEmail", async () => {
    mockCookieValue.mockReturnValue("valid-token");
    mockEmailForUserToken.mockReturnValue("real-owner@example.com");
    mockCreateSharedReport.mockResolvedValue({
      id: "uuid-1",
      token: "A".repeat(43),
      expiresAt: "2027-01-09T00:00:00.000Z",
    });

    const req = new Request("http://localhost:3000/api/share", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "http://localhost:3000",
        "x-forwarded-for": "10.0.0.2",
      },
      body: JSON.stringify({
        report: VALID_REPORT,
        ownerEmail: "spoofed@attacker.com",
        expiresInDays: 7,
      }),
    });
    const res = await createShare(req);
    expect(res.status).toBe(201);
    const body = (await res.json()) as { shareUrl: string };
    expect(body.shareUrl).toBe(`http://localhost:3000/share/${"A".repeat(43)}`);
    expect(mockCreateSharedReport).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerEmail: "real-owner@example.com",
        expiresInDays: 7,
      }),
    );
  });

  it("GET /api/share requires authentication", async () => {
    const res = await listShares();
    expect(res.status).toBe(401);
  });

  it("GET /api/share/[token] sets privacy headers and returns 404 when missing/expired/revoked", async () => {
    mockResolveSharedReport.mockResolvedValue(null);
    const req404 = new Request("http://localhost:3000/api/share/bad", {
      headers: { "x-forwarded-for": "10.0.0.3" },
    });
    const res404 = await getPublicShare(req404, { params: { token: "bad" } });
    expect(res404.status).toBe(404);
    expect(res404.headers.get("Cache-Control")).toBe("no-store, private");
    expect(res404.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(res404.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

    mockResolveSharedReport.mockResolvedValue({
      report: VALID_REPORT,
      expiresAt: "2027-01-09T00:00:00.000Z",
      createdAt: "2026-12-26T10:00:00.000Z",
    });
    const req200 = new Request("http://localhost:3000/api/share/ok", {
      headers: { "x-forwarded-for": "10.0.0.4" },
    });
    const res200 = await getPublicShare(req200, { params: { token: "B".repeat(43) } });
    expect(res200.status).toBe(200);
    expect(res200.headers.get("Cache-Control")).toBe("no-store, private");
  });

  it("DELETE /api/share/revoke/[id] enforces authentication and ownership", async () => {
    const res401 = await revokeShare(new Request("http://localhost:3000"), {
      params: { id: "11111111-1111-1111-1111-111111111111" },
    });
    expect(res401.status).toBe(401);

    mockCookieValue.mockReturnValue("valid-token");
    mockEmailForUserToken.mockReturnValue("attacker@example.com");
    mockRevokeSharedReport.mockResolvedValue(false);
    const res404 = await revokeShare(new Request("http://localhost:3000"), {
      params: { id: "11111111-1111-1111-1111-111111111111" },
    });
    expect(res404.status).toBe(404);
  });
});
