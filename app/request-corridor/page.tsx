"use client";

import { useState } from "react";
import Link from "next/link";
import { AFCFTA_PARTIES, CORRIDORS, corridorLabel } from "@/lib/corridors";

// Routes visitors can ask for. These are real African trade lanes, but
// they are NOT live yet, and no one has asked for them — the section is
// labelled "Not live yet" and shows no counts.
const ASKABLE_ROUTES: { from: string; to: string }[] = [
  { from: "Nigeria", to: "Togo" },
  { from: "Ghana", to: "Kenya" },
  { from: "Kenya", to: "Tanzania" },
  { from: "Nigeria", to: "Cameroon" },
];

export default function RequestCorridorPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [fromCountry, setFromCountry] = useState("");
  const [toCountry, setToCountry] = useState("");
  const [goods, setGoods] = useState("");

  const ready = fromCountry !== "" && toCountry !== "";

  // The ask arrives as an email to Jumcart — those emails ARE the count.
  // Nothing is sent from this page; the visitor's own email app sends it.
  const mailto =
    `mailto:enquiry@jumcart.com?subject=${encodeURIComponent(
      `New corridor ask — ${fromCountry} to ${toCountry}`,
    )}&body=${encodeURIComponent(
      [
        "Hello Jumcart,",
        "",
        `Please open this corridor: ${fromCountry} → ${toCountry}.`,
        "",
        `Name: ${name.trim() || "—"}`,
        `Email: ${email.trim() || "—"}`,
        `From: ${fromCountry}`,
        `To: ${toCountry}`,
        `Goods: ${goods.trim() || "—"}`,
        "",
        "Thank you.",
      ].join("\n"),
    )}`;

  function pickRoute(from: string, to: string) {
    setFromCountry(from);
    setToCountry(to);
    document
      .getElementById("ask-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Ask for a new corridor
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          We open the routes with the most asks first. Your ask arrives as an
          email — that is how we count.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-navy-900">Live now</h2>
          <p className="mt-2 text-slate-600">
            These five routes are open today. You can check paperwork on any
            of them.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CORRIDORS.map((corridor) => (
              <li
                key={corridor.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <span className="font-semibold text-navy-900">
                  {corridorLabel(corridor)}
                </span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  Live now
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-navy-900">
            Not live yet — ask for it
          </h2>
          <p className="mt-2 text-slate-600">
            These routes are not open yet. Tap one to ask for it, or pick your
            own two countries in the form below.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {ASKABLE_ROUTES.map((route) => (
              <button
                key={`${route.from}-${route.to}`}
                type="button"
                onClick={() => pickRoute(route.from, route.to)}
                className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 hover:bg-gold-100/50"
              >
                {route.from} → {route.to}
              </button>
            ))}
          </div>
        </section>

        <section
          id="ask-form"
          className="mt-10 scroll-mt-24 rounded-2xl border border-slate-200 p-7 shadow-card"
        >
          <h2 className="text-xl font-bold text-navy-900">Send your ask</h2>
          <p className="mt-2 text-slate-600">
            Fill in the two countries. Your name, email and goods help us
            know who is asking — only the countries are needed.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ask-name"
                className="block text-sm font-semibold text-navy-900"
              >
                Your name
              </label>
              <input
                id="ask-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              />
            </div>
            <div>
              <label
                htmlFor="ask-email"
                className="block text-sm font-semibold text-navy-900"
              >
                Your email
              </label>
              <input
                id="ask-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              />
            </div>
            <div>
              <label
                htmlFor="ask-from"
                className="block text-sm font-semibold text-navy-900"
              >
                From country
              </label>
              <select
                id="ask-from"
                value={fromCountry}
                onChange={(e) => setFromCountry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              >
                <option value="">Pick a country</option>
                {AFCFTA_PARTIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="ask-to"
                className="block text-sm font-semibold text-navy-900"
              >
                To country
              </label>
              <select
                id="ask-to"
                value={toCountry}
                onChange={(e) => setToCountry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              >
                <option value="">Pick a country</option>
                {AFCFTA_PARTIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="ask-goods"
                className="block text-sm font-semibold text-navy-900"
              >
                Goods (optional)
              </label>
              <input
                id="ask-goods"
                type="text"
                value={goods}
                onChange={(e) => setGoods(e.target.value)}
                placeholder="For example: dried groundnuts"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              />
            </div>
          </div>

          <div className="mt-7">
            {ready ? (
              <a
                href={mailto}
                className="inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
              >
                Send my ask →
              </a>
            ) : (
              <span className="inline-block cursor-not-allowed rounded-full bg-slate-200 px-7 py-3.5 font-semibold text-slate-500">
                Send my ask →
              </span>
            )}
            <p className="mt-3 text-sm text-slate-500">
              {ready
                ? "This opens your email app. Nothing is sent until you press send."
                : "Pick the two countries first, then send your ask."}
            </p>
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/corridors"
            className="inline-block rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
          >
            ← See the live corridors
          </Link>
          <Link
            href="/check"
            className="inline-block rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
          >
            Check my paperwork →
          </Link>
        </div>
      </main>
    </div>
  );
}
