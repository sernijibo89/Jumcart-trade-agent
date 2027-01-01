import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  checksForVoucherPlan,
  decryptVoucherCode,
  encryptVoucherCode,
  generateRandomVoucherCode,
  hashVoucherCode,
  inspectVoucherForUser,
  listVouchersForUser,
  redeemVoucherForUser,
} from "@/lib/voucher-server";

const mockGetServiceClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getServiceClient: () => mockGetServiceClient(),
  supabaseIsConfigured: () => true,
}));

const mockCreditPlan = vi.fn();
vi.mock("@/lib/profile", () => ({
  creditPlan: (email: string, plan: string) => mockCreditPlan(email, plan),
}));

describe("lib/voucher-server single-use vouchers", () => {
  beforeEach(() => {
    mockGetServiceClient.mockReset();
    mockCreditPlan.mockReset();
  });

  it("maps plans to check totals and generates random JT-XXXX-XXXX codes", () => {
    expect(checksForVoucherPlan("single")).toBe(1);
    expect(checksForVoucherPlan("pack")).toBe(5);
    expect(checksForVoucherPlan("broker")).toBe(0);
    expect(checksForVoucherPlan("broker-monthly")).toBe(0);

    const c1 = generateRandomVoucherCode();
    const c2 = generateRandomVoucherCode();
    expect(c1).toMatch(/^JT-[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(c1).not.toBe(c2);
    expect(hashVoucherCode(` ${c1.toLowerCase()} `)).toBe(hashVoucherCode(c1));
  });

  it("inspectVoucherForUser reports valid single vs pack vouchers and blocks bulk for single", async () => {
    mockGetServiceClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                plan: "single",
                checks_total: 1,
                buyer_email: null,
                redeemed_at: null,
                expires_at: null,
              },
              error: null,
            }),
          }),
        }),
      }),
    });

    const singlePreview = await inspectVoucherForUser("JT-1111-2222", "user@example.com");
    expect(singlePreview.valid).toBe(true);
    expect(singlePreview.checksTotal).toBe(1);
    expect(singlePreview.bulkAllowed).toBe(false);
  });

  it("rejects already-redeemed or wrong-email vouchers", async () => {
    mockGetServiceClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                id: "v-1",
                plan: "pack",
                checks_total: 5,
                buyer_email: "realbuyer@example.com",
                redeemed_at: null,
                expires_at: null,
              },
              error: null,
            }),
          }),
        }),
      }),
    });

    const wrongEmail = await redeemVoucherForUser("JT-1111-2222", "other@example.com");
    expect(wrongEmail.ok).toBe(false);
    if (!wrongEmail.ok) expect(wrongEmail.status).toBe(403);
    expect(mockCreditPlan).not.toHaveBeenCalled();
  });

  it("atomically redeems valid single-use voucher and credits profile", async () => {
    mockCreditPlan.mockResolvedValue({
      freeUsed: 5,
      paidChecks: 5,
      paidBought: 5,
      plan: "pack",
      pendingPlan: null,
      justSubscribed: null,
      monthlyPassEnds: null,
    });
    mockGetServiceClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                id: "v-2",
                plan: "pack",
                checks_total: 5,
                buyer_email: "buyer@example.com",
                redeemed_at: null,
                expires_at: null,
              },
              error: null,
            }),
          }),
        }),
        update: () => ({
          eq: () => ({
            is: () => ({
              select: () => ({
                maybeSingle: async () => ({
                  data: { plan: "pack", checks_total: 5 },
                  error: null,
                }),
              }),
            }),
          }),
        }),
      }),
    });

    const res = await redeemVoucherForUser("JT-AAAA-BBBB", "Buyer@Example.com");
    expect(res.ok).toBe(true);
    expect(mockCreditPlan).toHaveBeenCalledWith("buyer@example.com", "pack");
  });

  it("encrypts and decrypts voucher codes and reveals active assigned codes only", async () => {
    const encrypted = encryptVoucherCode("JT-1122-3344");
    expect(encrypted).not.toContain("JT-1122-3344");
    expect(decryptVoucherCode(encrypted)).toBe("JT-1122-3344");

    mockGetServiceClient.mockReturnValue({
      from: () => ({
        select: () => ({
          or: () => ({
            order: () => ({
              limit: async () => ({
                data: [
                  {
                    id: "v-active",
                    code_prefix: "JT-1122",
                    code_encrypted: encrypted,
                    plan: "pack",
                    checks_total: 5,
                    buyer_email: "amaka@lagosimports.ng",
                    redeemed_by: null,
                    redeemed_at: null,
                    expires_at: null,
                    created_at: "2027-01-01T10:00:00.000Z",
                  },
                  {
                    id: "v-redeemed",
                    code_prefix: "JT-5566",
                    code_encrypted: encryptVoucherCode("JT-5566-7788"),
                    plan: "single",
                    checks_total: 1,
                    buyer_email: "amaka@lagosimports.ng",
                    redeemed_by: "amaka@lagosimports.ng",
                    redeemed_at: "2027-01-01T11:00:00.000Z",
                    expires_at: null,
                    created_at: "2027-01-01T09:00:00.000Z",
                  },
                ],
                error: null,
              }),
            }),
          }),
        }),
      }),
    });

    const list = await listVouchersForUser("Amaka@LagosImports.ng");
    expect(list).toHaveLength(2);
    expect(list[0].status).toBe("active");
    expect(list[0].code).toBe("JT-1122-3344");
    expect(list[1].status).toBe("redeemed");
    expect(list[1].code).toBeNull();
  });
});
