import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const mockSignInWithPassword = vi.fn();
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: mockSignInWithPassword,
    },
  }),
}));

const mockCookieValue = vi.fn<() => string>();
vi.mock("next/headers", () => ({
  cookies: () => ({
    get: () => ({ value: mockCookieValue() }),
  }),
}));

const mockEmailForUserToken = vi.fn();
vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return {
    ...actual,
    emailForUserToken: (t: string) => mockEmailForUserToken(t),
  };
});

const mockRedeemVoucherForUser = vi.fn();
vi.mock("@/lib/voucher-server", () => ({
  inspectVoucherForUser: vi.fn(),
  redeemVoucherForUser: (code: string, email: string) =>
    mockRedeemVoucherForUser(code, email),
}));

vi.mock("@/lib/supabase", () => ({
  supabaseIsConfigured: () => true,
  getServiceClient: () => null,
}));

const mockGetOrCreateProfile = vi.fn();
const mockCreditPlan = vi.fn();
vi.mock("@/lib/profile", () => ({
  getOrCreateProfile: (email: string) => mockGetOrCreateProfile(email),
  creditPlan: (email: string, plan: string) => mockCreditPlan(email, plan),
  referralCodeFor: () => "REF12345",
  saveProfile: vi.fn(),
}));

import { POST as postSignin } from "@/app/api/auth/signin/route";
import { POST as postPassword } from "@/app/api/auth/password/route";
import { POST as postRedeem } from "@/app/api/voucher/redeem/route";

describe("Auth & Voucher API routes", () => {
  const origAdmin = process.env.ADMIN_PASSWORD;
  const origDash = process.env.DASHBOARD_PASSWORD;
  const origVoucher = process.env.VOUCHER_SECRET;
  const origUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const origAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  beforeEach(() => {
    process.env.ADMIN_PASSWORD = "admin-secret-pw";
    process.env.DASHBOARD_PASSWORD = "dash-secret-pw";
    process.env.VOUCHER_SECRET = "voucher-secret-123";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    mockCookieValue.mockReturnValue("");
    mockEmailForUserToken.mockReturnValue(null);
    mockRedeemVoucherForUser.mockReset();
    mockSignInWithPassword.mockReset();
    mockGetOrCreateProfile.mockReset();
    mockCreditPlan.mockReset();
  });

  afterEach(() => {
    process.env.ADMIN_PASSWORD = origAdmin;
    process.env.DASHBOARD_PASSWORD = origDash;
    process.env.VOUCHER_SECRET = origVoucher;
    process.env.NEXT_PUBLIC_SUPABASE_URL = origUrl;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = origAnon;
  });

  it("POST /api/auth/signin rejects wrong password (401) and accepts admin password (200)", async () => {
    const bad = await postSignin(
      new Request("http://localhost:3000/api/auth/signin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password: "wrong" }),
      }),
    );
    expect(bad.status).toBe(401);

    const good = await postSignin(
      new Request("http://localhost:3000/api/auth/signin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password: "admin-secret-pw", next: "/admin" }),
      }),
    );
    expect(good.status).toBe(200);
    const data = (await good.json()) as { role: string; redirect: string };
    expect(data.role).toBe("admin");
    expect(data.redirect).toBe("/admin");
  });

  it("POST /api/auth/password prevents open redirects on next parameter", async () => {
    mockSignInWithPassword.mockResolvedValue({
      data: { user: { email: "u@example.com" } },
      error: null,
    });
    mockGetOrCreateProfile.mockResolvedValue({ email: "u@example.com" });

    const resEvil = await postPassword(
      new Request("http://localhost:3000/api/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.2.0.1" },
        body: JSON.stringify({
          action: "signin",
          email: "u@example.com",
          password: "password123",
          next: "//evil.com",
        }),
      }),
    );
    expect(resEvil.status).toBe(200);
    expect(((await resEvil.json()) as { redirect: string }).redirect).toBe("/dashboard");

    const resSafe = await postPassword(
      new Request("http://localhost:3000/api/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.2.0.2" },
        body: JSON.stringify({
          action: "signin",
          email: "u@example.com",
          password: "password123",
          next: "/check",
        }),
      }),
    );
    expect(resSafe.status).toBe(200);
    expect(((await resSafe.json()) as { redirect: string }).redirect).toBe("/check");
  });

  it("POST /api/voucher/redeem requires sign-in (401) and delegates single-use redemption", async () => {
    const unauth = await postRedeem(
      new Request("http://localhost:3000/api/voucher/redeem", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.2.0.3" },
        body: JSON.stringify({ code: "JT-1111-2222" }),
      }),
    );
    expect(unauth.status).toBe(401);

    mockCookieValue.mockReturnValue("valid-user-token");
    mockEmailForUserToken.mockReturnValue("buyer@example.com");
    mockRedeemVoucherForUser.mockResolvedValue({
      ok: true,
      plan: "pack",
      checksTotal: 5,
      usage: {
        freeUsed: 5,
        paidChecks: 5,
        paidBought: 5,
        plan: "pack",
        pendingPlan: null,
        justSubscribed: null,
        monthlyPassEnds: null,
      },
    });

    const good = await postRedeem(
      new Request("http://localhost:3000/api/voucher/redeem", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.2.0.4" },
        body: JSON.stringify({ code: "JT-1111-2222" }),
      }),
    );
    expect(good.status).toBe(200);
    const body = (await good.json()) as { plan: string; checksTotal: number };
    expect(body.plan).toBe("pack");
    expect(body.checksTotal).toBe(5);
    expect(good.headers.get("set-cookie")).toBeNull();
  });
});
