import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockCookies = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) =>
      mockCookies.has(name) ? { value: mockCookies.get(name) } : undefined,
  }),
}));

const mockEmailForUserToken = vi.fn();
const mockRoleForToken = vi.fn();
vi.mock("@/lib/auth", () => ({
  SESSION_COOKIE: "jt-auth",
  adminPassword: () => "test-admin-secret",
  emailForUserToken: (t: string) => mockEmailForUserToken(t),
  roleForToken: (t: string) => mockRoleForToken(t),
}));

const mockConsumeCheck = vi.fn();
vi.mock("@/lib/profile", () => ({
  consumeCheck: (email: string) => mockConsumeCheck(email),
}));

const mockGetServiceClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  supabaseIsConfigured: () => true,
  getServiceClient: () => mockGetServiceClient(),
}));

vi.mock("@/lib/ai-check", () => ({
  aiIsConfigured: () => false,
  runAiCheck: async () => null,
  runFixGuide: async () => null,
}));

vi.mock("@/lib/share-server", () => ({
  createSharedReport: vi.fn().mockResolvedValue({
    id: "share-1",
    token: "T".repeat(43),
    expiresAt: "2027-01-12T00:00:00.000Z",
  }),
}));

import { createHash } from "node:crypto";
import { POST as postCheck } from "@/app/api/check/route";
import { POST as postV1Check } from "@/app/api/v1/check/route";

const VALID_BODY = {
  corridor: "ng-gh",
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
  packingExporterName: "Green Harvest Agro Ltd",
  goodsDescription: "Dried groundnuts",
  hsCode: "120242",
  declaredValue: "12500",
  currency: "USD",
  quantity: "25000",
  unit: "kg",
  unitPrice: "0.50",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
};

describe("POST /api/check & POST /api/v1/check", () => {
  const origVoucher = process.env.VOUCHER_SECRET;

  beforeEach(() => {
    mockCookies.clear();
    mockEmailForUserToken.mockReturnValue(null);
    mockRoleForToken.mockReturnValue(null);
    mockConsumeCheck.mockReset();
    mockGetServiceClient.mockReset();
    process.env.VOUCHER_SECRET = "test-voucher-secret";
  });

  it("POST /api/check enforces 2-check guest cookie limit and returns 402 on 3rd attempt", async () => {
    const sig2 = createHash("sha256")
      .update("guest:2:test-admin-secret")
      .digest("hex")
      .slice(0, 16);
    mockCookies.set("jt-guest", `2.${sig2}`);

    const req = new NextRequest("http://localhost:3000/api/check", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.1.0.1" },
      body: JSON.stringify(VALID_BODY),
    });
    const res = await postCheck(req);
    expect(res.status).toBe(402);
  });

  it("POST /api/check returns checkId and usage for signed-in user", async () => {
    mockCookies.set("jt-auth", "user-tok");
    mockEmailForUserToken.mockReturnValue("buyer@example.com");
    mockConsumeCheck.mockResolvedValue({
      freeUsed: 1,
      paidChecks: 0,
      paidBought: 0,
      plan: "free",
      pendingPlan: null,
      justSubscribed: null,
      monthlyPassEnds: null,
    });
    mockGetServiceClient.mockReturnValue({
      from: () => ({
        insert: () => ({
          select: () => ({
            single: async () => ({
              data: { id: "22222222-2222-2222-2222-222222222222" },
              error: null,
            }),
          }),
        }),
      }),
    });

    const req = new NextRequest("http://localhost:3000/api/check", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.1.0.2" },
      body: JSON.stringify(VALID_BODY),
    });
    const res = await postCheck(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { checkId: string; saved: boolean };
    expect(data.saved).toBe(true);
    expect(data.checkId).toBe("22222222-2222-2222-2222-222222222222");
  });

  it("POST /api/v1/check rejects missing API key with 401 and creates opaque shareUrl for jt_live_ key", async () => {
    const req401 = new NextRequest("http://localhost:3000/api/v1/check", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.1.0.3" },
      body: JSON.stringify(VALID_BODY),
    });
    expect((await postV1Check(req401)).status).toBe(401);

    mockConsumeCheck.mockResolvedValue({
      freeUsed: 1,
      paidChecks: 0,
      paidBought: 0,
      plan: "free",
      pendingPlan: null,
      justSubscribed: null,
      monthlyPassEnds: null,
    });
    mockGetServiceClient.mockReturnValue({
      from: (table: string) => {
        if (table === "profiles") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: { email: "api@example.com" },
                  error: null,
                }),
              }),
            }),
          };
        }
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({
                data: { id: "33333333-3333-3333-3333-333333333333" },
                error: null,
              }),
            }),
          }),
        };
      },
    });

    const req200 = new NextRequest("http://localhost:3000/api/v1/check", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": "jt_live_testkey123",
        "x-forwarded-for": "10.1.0.4",
      },
      body: JSON.stringify(VALID_BODY),
    });
    const res200 = await postV1Check(req200);
    expect(res200.status).toBe(200);
    const body = (await res200.json()) as { ok: boolean; shareUrl: string };
    expect(body.ok).toBe(true);
    expect(body.shareUrl).toBe(`https://www.jumcart.com/share/${"T".repeat(43)}`);
    process.env.VOUCHER_SECRET = origVoucher;
  });
});
