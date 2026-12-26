"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function safeNext(raw: string | null): string {
  if (!raw) return "/dashboard";
  const t = raw.trim();
  if (!t.startsWith("/") || t.startsWith("//") || t.startsWith("/\\")) return "/dashboard";
  return t;
}

// Landing page for the Supabase magic/verification link in the sign-in email.
// Reads the access token from the URL, hands it to the server to
// verify, then opens the preserved destination (or /dashboard).
function AuthCallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get("access_token") ?? "";
    if (!accessToken) {
      setError("This sign-in link is incomplete. Ask for a new code.");
      return;
    }
    let storedNext: string | null = null;
    try {
      storedNext = window.localStorage.getItem("jumcart-auth-next");
      window.localStorage.removeItem("jumcart-auth-next");
    } catch {
      // ignore
    }
    const target = safeNext(params.get("next") ?? storedNext);
    fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken }),
    })
      .then(async (res) => {
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) throw new Error(data.error ?? "Sign-in failed.");
        router.push(target);
        router.refresh();
      })
      .catch((e: Error) => setError(e.message));
  }, [router, params]);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <p className="text-slate-600">{error || "Signing you in…"}</p>
    </div>
  );
}

export default function AuthCallback() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center px-4">
          <p className="text-slate-600">Signing you in…</p>
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
