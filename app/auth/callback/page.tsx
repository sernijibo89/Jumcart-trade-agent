"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Landing page for the Supabase magic link in the sign-in email.
// Reads the access token from the URL, hands it to the server to
// verify, then opens the dashboard.
export default function AuthCallback() {
  const router = useRouter();
  const [error, setError] = useState("");
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get("access_token") ?? "";
    if (!accessToken) {
      setError("This sign-in link is incomplete. Ask for a new code.");
      return;
    }
    fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken }),
    })
      .then(async (res) => {
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) throw new Error(data.error ?? "Sign-in failed.");
        router.push("/dashboard");
        router.refresh();
      })
      .catch((e: Error) => setError(e.message));
  }, [router]);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <p className="text-slate-600">{error || "Signing you in…"}</p>
    </div>
  );
}
