import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import {
  sessionToken,
  roleForToken,
  signinReady,
  userSessionToken,
  emailForUserToken,
} from "@/lib/auth";
import { rateLimited } from "@/lib/rate-limit";

describe("lib/auth token signing and verification", () => {
  const origAdmin = process.env.ADMIN_PASSWORD;
  const origDash = process.env.DASHBOARD_PASSWORD;

  beforeEach(() => {
    process.env.ADMIN_PASSWORD = "test-admin-password-123";
    process.env.DASHBOARD_PASSWORD = "test-user-password-456";
  });

  afterEach(() => {
    process.env.ADMIN_PASSWORD = origAdmin;
    process.env.DASHBOARD_PASSWORD = origDash;
    vi.useRealTimers();
  });

  it("verifies admin and dashboard user session tokens", () => {
    expect(signinReady()).toBe(true);
    const adminTok = sessionToken("admin", "test-admin-password-123");
    const userTok = sessionToken("user", "test-user-password-456");

    expect(roleForToken(adminTok)).toBe("admin");
    expect(roleForToken(userTok)).toBe("user");
    expect(roleForToken("invalid-token")).toBeNull();
    expect(roleForToken("")).toBeNull();
  });

  it("creates and verifies normalized OTP/password user tokens and rejects tampering", () => {
    const tok = userSessionToken("Exporter@Example.COM");
    expect(tok.startsWith("u.")).toBe(true);
    expect(emailForUserToken(tok)).toBe("exporter@example.com");

    // Tamper signature
    const tampered = `${tok.slice(0, -2)}xx`;
    expect(emailForUserToken(tampered)).toBeNull();
    expect(emailForUserToken("u.invalid")).toBeNull();
  });

  it("fails closed when ADMIN_PASSWORD is missing", () => {
    const tok = userSessionToken("user@example.com");
    process.env.ADMIN_PASSWORD = "";
    expect(emailForUserToken(tok)).toBeNull();
  });
});

describe("lib/rate-limit", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("enforces limit within window and resets after window expires", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-29T10:00:00Z"));

    const key = `test-ip-${Math.random()}`;
    expect(rateLimited(key, 2, 1000)).toBe(false); // 1
    expect(rateLimited(key, 2, 1000)).toBe(false); // 2
    expect(rateLimited(key, 2, 1000)).toBe(true); // 3 -> blocked

    vi.advanceTimersByTime(1001);
    expect(rateLimited(key, 2, 1000)).toBe(false); // window reset
  });
});
