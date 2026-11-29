"use client";

import { useState } from "react";
import { CORRIDORS, corridorLabel } from "@/lib/corridors";

export default function WaitlistForm() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("broker");
  const [corridor, setCorridor] = useState("ng-gh");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, company, email, role, corridor }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (res.ok && data.ok) {
        setStatus("done");
        setMessage(data.message ?? "Thank you. You are on the list.");
      } else {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Could not reach the server. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6">
        <p className="text-lg font-semibold text-emerald-900">You are on the list.</p>
        <p className="mt-1 text-emerald-800">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="wl-name" className="block text-sm font-semibold text-navy-900">
            Your name
          </label>
          <input
            id="wl-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Adaeze Okafor"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="wl-company" className="block text-sm font-semibold text-navy-900">
            Company
          </label>
          <input
            id="wl-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Okafor Freight Ltd"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
      </div>
      <div>
        <label htmlFor="wl-email" className="block text-sm font-semibold text-navy-900">
          Work email
        </label>
        <input
          id="wl-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="wl-role" className="block text-sm font-semibold text-navy-900">
          I am a
        </label>
        <select
          id="wl-role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
        >
          <option value="broker">Licensed broker / freight forwarder</option>
          <option value="exporter">Exporter (I sell goods abroad)</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div>
        <label htmlFor="wl-corridor" className="block text-sm font-semibold text-navy-900">
          Corridor I want
        </label>
        <select
          id="wl-corridor"
          value={corridor}
          onChange={(e) => setCorridor(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
        >
          {CORRIDORS.map((c) => (
            <option key={c.id} value={c.id}>
              {corridorLabel(c)}
              {c.status === "live" ? " — live now" : " — opening soon"}
            </option>
          ))}
        </select>
      </div>
      {status === "error" && (
        <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-800">
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-lg bg-accent-500 px-6 py-3 font-semibold text-white hover:bg-accent-600 disabled:opacity-60"
      >
        {status === "sending" ? "Joining..." : "Join the waitlist"}
      </button>
      <p className="text-xs text-slate-500">
        One email when your corridor opens. No spam. We never share your details.
      </p>
    </form>
  );
}
