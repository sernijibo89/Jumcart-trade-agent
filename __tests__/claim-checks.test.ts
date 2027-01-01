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

const mockGetServiceClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getServiceClient: () => mockGetServiceClient(),
  supabaseIsConfigured: () => true,
}));

import { POST as claimChecks } from "@/app/api/me/claim-checks/route";

describe("POST /api/me/claim-checks", () => {
  beforeEach(() => {
    mockCookieValue.mockReturnValue("");
    mockEmailForUserToken.mockReturnValue(null);
    mockGetServiceClient.mockReset();
  });

  it("rejects unauthenticated callers with 401", async () => {
    const res = await claimChecks(
      new Request("http://localhost:3000/api/me/claim-checks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ checkIds: ["11111111-1111-1111-1111-111111111111"] }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("updates only unclaimed rows (email IS NULL) for valid UUIDs", async () => {
    mockCookieValue.mockReturnValue("valid-tok");
    mockEmailForUserToken.mockReturnValue("User@Example.com");

    const isFn = vi.fn().mockReturnValue({
      select: vi.fn().mockResolvedValue({
        data: [{ id: "11111111-1111-1111-1111-111111111111" }],
        error: null,
      }),
    });
    const inFn = vi.fn().mockReturnValue({ is: isFn });
    const update = vi.fn().mockReturnValue({ in: inFn });
    mockGetServiceClient.mockReturnValue({
      from: () => ({ update }),
    });

    const res = await claimChecks(
      new Request("http://localhost:3000/api/me/claim-checks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          checkIds: [
            "11111111-1111-1111-1111-111111111111",
            "not-a-uuid",
          ],
        }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, claimed: 1 });
    expect(update).toHaveBeenCalledWith({ email: "user@example.com" });
    expect(inFn).toHaveBeenCalledWith("id", ["11111111-1111-1111-1111-111111111111"]);
    expect(isFn).toHaveBeenCalledWith("email", null);
  });
});
