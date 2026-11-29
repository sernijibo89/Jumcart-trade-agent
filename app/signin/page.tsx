"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function SigninForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const where =
    next === "/admin"
      ? "the Admin dashboard"
      : next === "/dashboard"
        ? "My dashboard"
        : "your dashboard";

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, next }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        redirect?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.redirect) {
        setError(data.error ?? "Something went wrong. Try again.");
        return;
      }
      router.push(data.redirect);
      router.refresh();
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-16">
      <main className="w-full max-w-md">
        <div className="gold-rule" />
        <div className="mt-6 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 font-display text-2xl font-bold text-gold-400">
            J
          </span>
          <span className="leading-tight">
            <span className="block text-xl font-bold text-navy-900">
              Jumcart Trade
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-gold-600">
              Paperwork, checked
            </span>
          </span>
        </div>

        <h1 className="mt-8 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
          Sign in
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Sign in to open {where}.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          The admin password opens the Admin dashboard. The dashboard
          password opens My dashboard. If you paid for checks, the code we
          sent you signs you in when you redeem it — no password needed.
        </p>

        <form onSubmit={signin} className="mt-8">
          <label
            htmlFor="password"
            className="block text-sm font-bold text-navy-900"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-navy-900 outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-200"
          />
          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-500">
          No password yet? Write to{" "}
          <a
            href="mailto:enquiry@jumcart.com"
            className="font-semibold text-gold-700 underline"
          >
            enquiry@jumcart.com
          </a>
          .
        </p>
      </main>
    </div>
  );
}

export default function SigninPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white px-4">
          <p className="text-slate-500">Loading…</p>
        </div>
      }
    >
      <SigninForm />
    </Suspense>
  );
}
