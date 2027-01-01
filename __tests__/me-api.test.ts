import { describe, expect, it, vi, beforeEach } from "vitest";

const mockCookieValue = vi.fn<() => string>();
vi.mock("next/headers", () => ({
  cookies: () => ({
    get: () => ({ value: mockCookieValue() }),
  }),
}));

const mockEmailForUserToken = vi.fn();
const mockRoleForToken = vi.fn();
vi.mock("@/lib/auth", () => ({
  SESSION_COOKIE: "jt-auth",
  emailForUserToken: (t: string) => mockEmailForUserToken(t),
  roleForToken: (t: string) => mockRoleForToken(t),
}));

const mockGetOrCreateProfile = vi.fn();
vi.mock("@/lib/profile", () => ({
  getOrCreateProfile: (email: string) => mockGetOrCreateProfile(email),
  referralCodeFor: () => "ABCD1234",
  rowToUsage: (p: Record<string, unknown>) => ({
    freeUsed: p.free_used,
    paidChecks: p.paid_checks,
    paidBought: p.paid_bought,
    plan: p.plan,
    pendingPlan: p.pending_plan,
    justSubscribed: null,
    monthlyPassEnds: null,
  }),
  saveProfile: vi.fn(),
}));

const mockGetServiceClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getServiceClient: () => mockGetServiceClient(),
  supabaseIsConfigured: () => true,
}));

import { GET as getMe } from "@/app/api/me/route";
import { isSavedCheck } from "@/lib/saved-checks";

describe("GET /api/me account-tied history & usage", () => {
  beforeEach(() => {
    mockCookieValue.mockReturnValue("");
    mockEmailForUserToken.mockReturnValue(null);
    mockRoleForToken.mockReturnValue(null);
    mockGetOrCreateProfile.mockReset();
    mockGetServiceClient.mockReset();
  });

  it("returns signedIn: false when unauthenticated", async () => {
    const res = await getMe();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ signedIn: false });
  });

  it("maps server checks into valid SavedCheck objects tied to the email account", async () => {
    mockCookieValue.mockReturnValue("user-session");
    mockEmailForUserToken.mockReturnValue("exporter@example.com");
    mockGetOrCreateProfile.mockResolvedValue({
      email: "exporter@example.com",
      free_used: 2,
      paid_checks: 5,
      paid_bought: 5,
      plan: "pack",
      pending_plan: null,
      monthly_pass_ends: null,
      api_key_prefix: null,
    });

    const limit = vi.fn().mockResolvedValue({
      data: [
        {
          id: "chk-uuid-1",
          corridor: "ng-gh",
          hs_code: "120242",
          created_at: "2027-01-01T08:00:00.000Z",
          result: {
            summary: {
              verdict: "Looks ready — your broker can do a final check and file.",
              passCount: 6,
              flagCount: 1,
              fixCount: 0,
            },
            findings: [
              { check: "HS code", result: "pass", explanation: "Valid." },
            ],
            input: {
              goodsDescription: "Dried groundnuts",
              exporterName: "Green Harvest Agro Ltd",
              importerName: "Accra Foods Ltd",
              declaredValue: "12500",
              currency: "USD",
              quantity: "25000",
              unit: "kg",
              invoiceNumber: "INV-2027-001",
            },
          },
        },
      ],
    });
    mockGetServiceClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            order: () => ({ limit }),
          }),
        }),
      }),
    });

    const res = await getMe();
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      signedIn: boolean;
      email: string;
      usage: { freeUsed: number; paidChecks: number };
      checks: unknown[];
    };
    expect(body.signedIn).toBe(true);
    expect(body.email).toBe("exporter@example.com");
    expect(body.usage.freeUsed).toBe(2);
    expect(body.usage.paidChecks).toBe(5);
    expect(body.checks).toHaveLength(1);
    expect(isSavedCheck(body.checks[0])).toBe(true);
  });
});
