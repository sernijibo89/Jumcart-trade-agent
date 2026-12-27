import type { Metadata } from "next";
import Link from "next/link";
import SharedReportView from "@/components/SharedReportView";
import { resolveSharedReport } from "@/lib/share-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shared Paperwork Report — Jumcart Trade",
  robots: { index: false, follow: false },
};

export default async function SharedTokenPage({
  params,
}: {
  params: { token: string };
}) {
  const resolved = await resolveSharedReport(params.token ?? "");

  if (!resolved) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            This share link is unavailable.
          </h1>
          <p className="mt-2 leading-relaxed text-slate-700">
            The link may have expired, been revoked by the sender, or was
            typed incorrectly. Ask the exporter or broker to send a fresh
            share link.
          </p>
        </div>
        <Link
          href="/check"
          className="mt-6 inline-block rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
        >
          Run your own check →
        </Link>
      </main>
    );
  }

  return (
    <SharedReportView check={resolved.report} expiresAt={resolved.expiresAt} />
  );
}
