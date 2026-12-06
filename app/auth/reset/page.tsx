"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

// Landing page for the password-reset email link.
export default function ResetPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get("access_token")) setReady(true);
    else setError("This reset link is incomplete or expired. Ask for a new one on the sign-in page.");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setBusy(true); setError("");
    try {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const accessToken = hash.get("access_token") ?? "";
      const refreshToken = hash.get("refresh_token") ?? "";
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
      );
      const { error: sErr } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
      if (sErr) throw new Error("Reset link expired. Ask for a new one.");
      const { error: uErr } = await supabase.auth.updateUser({ password });
      if (uErr) throw new Error(uErr.message);
      const res = await fetch("/api/auth/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken }),
      });
      if (!res.ok) throw new Error("Password changed. Sign in with it now.");
      router.push("/dashboard"); router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-16">
      <main className="w-full max-w-md">
        <h1 className="font-display text-3xl font-bold text-navy-900">Set a new password</h1>
        <form onSubmit={submit} className="mt-8">
          <label htmlFor="pw" className="block text-sm font-bold text-navy-900">New password</label>
          <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password" placeholder="At least 8 characters"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-navy-900 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-200" />
          {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
          <button type="submit" disabled={busy || !ready}
            className="mt-6 w-full rounded-full bg-gold-500 px-6 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60">
            {busy ? "Saving…" : "Save password and open my dashboard"}
          </button>
        </form>
      </main>
    </div>
  );
}
