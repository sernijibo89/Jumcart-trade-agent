import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockListVouchersForUser = vi.fn();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: () => ({ value: "test-token" }),
  }),
}));

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return {
    ...actual,
    emailForUserToken: vi.fn(),
  };
});

vi.mock("@/lib/voucher-server", () => ({
  listVouchersForUser: (...args: unknown[]) => mockListVouchersForUser(...args),
}));

import { emailForUserToken } from "@/lib/auth";
import { GET } from "@/app/api/me/vouchers/route";

describe("GET /api/me/vouchers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(emailForUserToken).mockReturnValue(null);
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("returns user vouchers when signed in", async () => {
    vi.mocked(emailForUserToken).mockReturnValue("amaka@lagosimports.ng");
    mockListVouchersForUser.mockResolvedValue([
      {
        id: "v-1",
        code: "JT-1234-5678",
        codePrefix: "JT-1234",
        plan: "pack",
        checksTotal: 5,
        status: "active",
        redeemedAt: null,
        expiresAt: null,
        createdAt: "2027-01-01T10:00:00.000Z",
      },
    ]);

    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(mockListVouchersForUser).toHaveBeenCalledWith("amaka@lagosimports.ng");
    expect(body.vouchers).toHaveLength(1);
    expect(body.vouchers[0].code).toBe("JT-1234-5678");
  });
});
