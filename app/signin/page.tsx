"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Mode = "signin" | "create" | "reset" | "admin";

// Disabled until Google OAuth is configured in Supabase Auth.
const GOOGLE_AUTH_ENABLED = false;

function SigninForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const [mode, setMode] = useState<Mode>(next === "/admin" ? "admin" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setNote(""); setBusy(true);
    try {
      if (mode === "admin") {
        const res = await fetch("/api/auth/signin", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, next: "/admin" }),
        });
        const data = (await res.json()) as { ok?: boolean; redirect?: string; error?: string };
        if (!res.ok || !data.ok || !data.redirect) { setError(data.error ?? "Wrong password."); return; }
        router.push(data.redirect); router.refresh(); return;
      }
      const action = mode === "create" ? "signup" : mode === "reset" ? "reset" : "signin";
      if (action === "signup" && next) {
        try { window.localStorage.setItem("jumcart-auth-next", next); } catch {}
      }
      const res = await fetch("/api/auth/password", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, email, password, ref: params.get("ref") ?? "", next }),
      });
      const data = (await res.json()) as { ok?: boolean; redirect?: string; message?: string; error?: string };
      if (!res.ok || !data.ok) { setError(data.error ?? "Something went wrong. Try again."); return; }
      if (data.redirect) { router.push(data.redirect); router.refresh(); return; }
      setNote(data.message ?? "Check your email.");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally { setBusy(false); }
  }

  const inputCls = "mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-navy-900 outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-200";
  const tabCls = (m: Mode) =>
    `flex-1 rounded-full px-4 py-2.5 text-sm font-bold transition ${mode === m ? "bg-navy-900 text-white" : "text-navy-900 hover:bg-slate-100"}`;

  async function signInWithGoogle() {
    setError("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon) { setError("Google sign-in is not ready yet."); return; }
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(url, anon);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: "https://www.jumcart.com/auth/callback" },
    });
    if (error) setError("Google sign-in could not start. Use email and password.");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-16">
      <main className="w-full max-w-md">
        <div className="gold-rule" />
        <div className="mt-6 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 font-display text-2xl font-bold text-gold-400">J</span>
          <span className="leading-tight">
            <span className="block text-xl font-bold text-navy-900">Jumcart Trade</span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-gold-600">Paperwork, checked</span>
          </span>
        </div>

        <h1 className="mt-8 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
          {mode === "create" ? "Create account" : mode === "reset" ? "Reset password" : mode === "admin" ? "Admin sign in" : "Sign in"}
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          {mode === "create"
            ? "Create your account and land straight in your dashboard — 2 free checks waiting."
            : mode === "reset"
              ? "Enter your email. We send a link to set a new password."
              : mode === "admin"
                ? "Admin password only."
                : "Sign in to open your dashboard — your checks, your plan, your money."}
        </p>

        {GOOGLE_AUTH_ENABLED && mode !== "admin" && (
          <button type="button" onClick={signInWithGoogle}
            className="mt-5 flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 px-6 py-3 font-semibold text-navy-900 transition hover:border-gold-500">
            <span className="font-display text-lg font-bold">G</span> Continue with Google
          </button>
        )}
        {mode !== "admin" && (
          <div className="mt-6 flex rounded-full border border-slate-200 p-1">
            <button type="button" className={tabCls("signin")} onClick={() => { setMode("signin"); setError(""); setNote(""); }}>Sign in</button>
            <button type="button" className={tabCls("create")} onClick={() => { setMode("create"); setError(""); setNote(""); }}>Create account</button>
          </div>
        )}

        <form onSubmit={submit} className="mt-6">
          {mode !== "admin" && (
            <>
              <label htmlFor="email" className="block text-sm font-bold text-navy-900">Your email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                autoComplete="email" placeholder="you@example.com" className={inputCls} />
            </>
          )}
          {mode !== "reset" && (
            <>
              <label htmlFor="password" className="mt-4 block text-sm font-bold text-navy-900">
                {mode === "create" ? "Choose a password" : "Password"}
              </label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "create" ? "new-password" : "current-password"}
                placeholder={mode === "create" ? "At least 8 characters" : "Enter your password"} className={inputCls} />
            </>
          )}
          {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
          {note && <p className="mt-3 text-sm font-semibold text-emerald-700">{note}</p>}
          <button type="submit" disabled={busy}
            className="mt-6 w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60">
            {busy ? "Please wait…" : mode === "create" ? "Create account" : mode === "reset" ? "Email me a reset link" : "Sign in"}
          </button>
        </form>

        {mode === "signin" && (
          <button type="button" onClick={() => { setMode("reset"); setError(""); setNote(""); }}
            className="mt-4 text-sm font-semibold text-gold-700 underline">
            Forgot password? Reset it
          </button>
        )}
        {mode === "reset" && (
          <button type="button" onClick={() => setMode("signin")}
            className="mt-4 text-sm font-semibold text-gold-700 underline">
            Back to sign in
          </button>
        )}
        <p className="mt-8 text-sm text-slate-500">
          Need help? Write to{" "}
          <a href="mailto:enquiry@jumcart.com" className="font-semibold text-gold-700 underline">enquiry@jumcart.com</a>.
        </p>
      </main>
    </div>
  );
}

export default function SigninPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-white px-4"><p className="text-slate-500">Loading…</p></div>}>
      <SigninForm />
    </Suspense>
  );
}
