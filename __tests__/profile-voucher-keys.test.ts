import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  consumeCheck,
  creditPlan,
  referralCodeFor,
  rowToUsage,
  type ProfileRow,
} from "@/lib/profile";
import { planForVoucher, voucherCode } from "@/lib/voucher";
import {
  apiKeyForPlan,
  apiKeyHash,
  apiPlanForKey,
  monthlyPassEnded,
} from "@/lib/api-keys";

const mockGetServiceClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getServiceClient: () => mockGetServiceClient(),
  supabaseIsConfigured: () => true,
}));

function makeProfile(overrides: Partial<ProfileRow> = {}): ProfileRow {
  return {
    email: "buyer@example.com",
    free_used: 0,
    paid_checks: 0,
    paid_bought: 0,
    plan: "free",
    pending_plan: null,
    monthly_pass_ends: null,
    ...overrides,
  };
}

describe("lib/profile usage & quota logic", () => {
  beforeEach(() => {
    mockGetServiceClient.mockReset();
  });

  it("maps expired broker-monthly pass back to free in rowToUsage", () => {
    const expired = rowToUsage(
      makeProfile({
        plan: "broker-monthly",
        monthly_pass_ends: new Date(Date.now() - 60_000).toISOString(),
      }),
    );
    expect(expired.plan).toBe("free");
    expect(expired.monthlyPassEnds).toBeNull();

    const active = rowToUsage(
      makeProfile({
        plan: "broker-monthly",
        monthly_pass_ends: new Date(Date.now() + 86_400_000).toISOString(),
      }),
    );
    expect(active.plan).toBe("broker-monthly");
    expect(active.monthlyPassEnds).toBeTypeOf("number");
  });

  it("consumes free checks first, then paid checks, and returns null when exhausted", async () => {
    let current = makeProfile({ free_used: 4, paid_checks: 1, paid_bought: 1 });

    mockGetServiceClient.mockImplementation(() => ({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: current, error: null }),
          }),
        }),
        update: (patch: Partial<ProfileRow>) => ({
          eq: () => ({
            select: () => ({
              single: async () => {
                current = { ...current, ...patch };
                return { data: current, error: null };
              },
            }),
          }),
        }),
      }),
    }));

    const afterFree = await consumeCheck("buyer@example.com");
    expect(afterFree?.freeUsed).toBe(5);
    expect(afterFree?.paidChecks).toBe(1);

    const afterPaid = await consumeCheck("buyer@example.com");
    expect(afterPaid?.freeUsed).toBe(5);
    expect(afterPaid?.paidChecks).toBe(0);

    const exhausted = await consumeCheck("buyer@example.com");
    expect(exhausted).toBeNull();
  });

  it("credits pack (+5) and single (+1) plans accurately", async () => {
    let current = makeProfile({ free_used: 5, paid_checks: 0, paid_bought: 0 });
    mockGetServiceClient.mockImplementation(() => ({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: current, error: null }),
          }),
        }),
        update: (patch: Partial<ProfileRow>) => ({
          eq: () => ({
            select: () => ({
              single: async () => {
                current = { ...current, ...patch };
                return { data: current, error: null };
              },
            }),
          }),
        }),
      }),
    }));

    const pack = await creditPlan("buyer@example.com", "pack");
    expect(pack?.plan).toBe("pack");
    expect(pack?.paidChecks).toBe(5);
    expect(pack?.paidBought).toBe(5);

    const single = await creditPlan("buyer@example.com", "single");
    expect(single?.paidChecks).toBe(6);
    expect(single?.paidBought).toBe(6);
  });

  it("generates deterministic uppercase 8-char referral codes", () => {
    expect(referralCodeFor("User@Example.com")).toBe(
      referralCodeFor("user@example.com"),
    );
    expect(referralCodeFor("user@example.com")).toMatch(/^[0-9A-F]{8}$/);
  });
});

describe("lib/voucher & lib/api-keys", () => {
  it("generates and validates voucher codes for paid plans only", () => {
    const secret = "test-voucher-secret";
    const packCode = voucherCode("pack", secret);
    expect(packCode).toMatch(/^JT-[0-9A-F]{6}$/);
    expect(planForVoucher(` ${packCode.toLowerCase()} `, secret)).toBe("pack");
    expect(planForVoucher("JT-000000", secret)).toBeNull();
  });

  it("matches API keys for all plans including free and checks monthlyPassEnded", () => {
    const secret = "test-voucher-secret";
    const freeKey = apiKeyForPlan("free", secret);
    expect(apiPlanForKey(freeKey, secret)).toBe("free");
    expect(apiKeyHash(freeKey)).toHaveLength(12);

    expect(monthlyPassEnded(null)).toBe(false);
    expect(monthlyPassEnded(Date.now() - 5 * 86_400_000)).toBe(false);
    expect(monthlyPassEnded(Date.now() - 31 * 86_400_000)).toBe(true);
  });
});
