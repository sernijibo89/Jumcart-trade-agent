"use client";
import { useEffect, useState } from "react";
import { FREE_CHECKS } from "@/lib/usage";

interface UserRow {
  email: string; free_used: number; paid_checks: number; plan: string;
  pending_plan: string | null; created_at: string; lastCheck: string | null;
}

export default function UsersList() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (r) => {
        const d = (await r.json()) as { users?: UserRow[]; error?: string };
        if (!r.ok) throw new Error(d.error ?? "Could not load users.");
        setUsers(d.users ?? []);
      })
      .catch((e: Error) => setError(e.message));
  }, []);
  const pending = (users ?? []).filter((u) => u.pending_plan);
  return (
    <div>
      {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
      {users === null && !error && <p className="text-slate-600">Loading users…</p>}
      {users !== null && users.length === 0 && <p className="text-slate-600">No signups yet.</p>}
      {pending.length > 0 && (
        <div className="mb-6 rounded-2xl border border-gold-300 bg-gold-100/60 p-5">
          <h3 className="font-bold text-navy-900">Picked a plan, did not pay — follow up</h3>
          <ul className="mt-3 space-y-2">
            {pending.map((u) => (
              <li key={u.email} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span><strong>{u.email}</strong> — {u.pending_plan}</span>
                <a className="rounded-full bg-navy-900 px-4 py-1.5 font-semibold text-white"
                  href={`mailto:${u.email}?subject=${encodeURIComponent("Your Jumcart Trade plan")}&body=${encodeURIComponent(`Hello,\n\nYou picked the ${u.pending_plan} plan on Jumcart Trade but did not finish payment. Your checks are waiting — reply here and I will help you finish in one minute.\n\nSani Jibo, Jumcart Trade`)}`}>
                  Email follow-up
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {users !== null && users.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-slate-500">
              <th className="px-4 py-3">Email</th><th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Free used</th><th className="px-4 py-3">Paid left</th>
              <th className="px-4 py-3">Joined</th><th className="px-4 py-3">Last check</th>
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.email} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-semibold text-navy-900">{u.email}</td>
                  <td className="px-4 py-3">{u.plan}{u.pending_plan ? ` (pending ${u.pending_plan})` : ""}</td>
                  <td className="px-4 py-3">{u.free_used}/{FREE_CHECKS}</td>
                  <td className="px-4 py-3">{u.paid_checks}</td>
                  <td className="px-4 py-3">{new Date(u.created_at).toLocaleDateString("en-GB")}</td>
                  <td className="px-4 py-3">{u.lastCheck ? new Date(u.lastCheck).toLocaleDateString("en-GB") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
