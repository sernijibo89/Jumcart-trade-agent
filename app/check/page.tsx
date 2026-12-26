"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CheckSuggestion, CheckSummary, Finding } from "@/lib/checks";
import type { FixGuide } from "@/lib/ai-check";
import { CORRIDORS, corridorLabel, findCorridor, isKnownCorridor } from "@/lib/corridors";
import { buildCheckReportPdf, checkReportPdfFilename } from "@/lib/check-report-pdf";
import {
  buildFixedPapersPdf,
  fixedPapersPdfFilename,
  type FixedPapersData,
} from "@/lib/fixed-papers-pdf";
import {
  buildPassedCertificatePdf,
  certificatePdfFilename,
} from "@/lib/certificate-pdf";
import { findProduct, productsForCorridor } from "@/lib/products";
import { saveCheck, updateSavedCheck, type SavedCheck } from "@/lib/saved-checks";
import {
  clearPendingShare,
  loadPendingShare,
  requestShareLink,
  savePendingShare,
  whatsappReportText,
  whatsappReportUrl,
  type ShareExpiryDays,
} from "@/lib/share";
import { loadMyBroker, myBrokerPhoneDigits, type MyBroker } from "@/lib/my-broker";
import { stuckDaysSince, stuckText } from "@/lib/stuck-clock";
import {
  FREE_CHECKS,
  canCheck,
  checksLeft,
  freeLeft,
  loadUsage,
  mirrorUsage,
  useOneCheck,
  type Usage,
} from "@/lib/usage";
import SubscribePanel from "@/components/SubscribePanel";
import UploadDocuments from "@/components/UploadDocuments";
import PapersChecklist from "@/components/PapersChecklist";
import FormHelper from "@/components/FormHelper";
import { loadBrokerProfile } from "@/lib/broker-profile";

type FormState = {
  corridor: string;
  exporterName: string;
  importerName: string;
  packingExporterName: string;
  goodsDescription: string;
  hsCode: string;
  declaredValue: string;
  currency: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  originCountry: string;
  destinationCountry: string;
  invoiceNumber: string;
  packingListRef: string;
};

const EMPTY_FORM: FormState = {
  corridor: "ng-gh",
  exporterName: "",
  importerName: "",
  packingExporterName: "",
  goodsDescription: "",
  hsCode: "",
  declaredValue: "",
  currency: "USD",
  quantity: "",
  unit: "kg",
  unitPrice: "",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
  invoiceNumber: "",
  packingListRef: "",
};

const CLEAN_EXAMPLE: FormState = {
  corridor: "ng-gh",
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
  packingExporterName: "Green Harvest Agro Ltd",
  goodsDescription: "Dried groundnuts, 50kg bags",
  hsCode: "120242",
  declaredValue: "12500",
  currency: "USD",
  quantity: "25000",
  unit: "kg",
  unitPrice: "0.50",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
  invoiceNumber: "INV-2026-014",
  packingListRef: "PL-2026-014",
};

const BROKEN_EXAMPLE: FormState = {
  corridor: "ng-gh",
  exporterName: "Green Harvest Agro Ltd",
  importerName: "Accra Foods Ltd",
  packingExporterName: "Green Harvest Trading Co",
  goodsDescription: "Dried groundnuts, 50kg bags",
  hsCode: "999999",
  declaredValue: "12500",
  currency: "USD",
  quantity: "25000",
  unit: "kg",
  unitPrice: "0.80",
  originCountry: "Nigeria",
  destinationCountry: "Ghana",
  invoiceNumber: "INV-2026-014",
  packingListRef: "PL-2026-014",
};

function badge(result: string) {
  if (result === "pass") return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (result === "fix") return "bg-red-100 text-red-800 border-red-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy-900">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  id: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-navy-900"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const CURRENCIES = ["USD", "NGN", "GHS", "KES", "ZAR"];
const UNITS = ["kg", "tonnes", "bags", "cartons", "pieces", "litres"];

export default function CheckPage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  // Goods picked from the dropdown: a product name on this corridor,
  // "other" when the user types their own goods, "" when nothing is picked.
  const [goodsPick, setGoodsPick] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<CheckSummary | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  // The AI "how to fix it" guide, one entry per fix finding.
  // Empty when nothing needs a fix, or when the guide could not run.
  const [fixGuide, setFixGuide] = useState<FixGuide[]>([]);
  const [aiNote, setAiNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [usage, setUsage] = useState<Usage | null>(null);
  const resultsRef = useRef<HTMLElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [checkId, setCheckId] = useState<string | null>(null);
  const [shareExpiryDays, setShareExpiryDays] = useState<ShareExpiryDays>(14);
  const [sharedUrl, setSharedUrl] = useState<string | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareError, setShareError] = useState("");
  const [savedCheck, setSavedCheck] = useState<SavedCheck | null>(null);
  const [stuckDate, setStuckDate] = useState("");
  const [stuckSaved, setStuckSaved] = useState(false);
  const [fixedPapersMade, setFixedPapersMade] = useState(false);
  const [myBroker, setMyBroker] = useState<MyBroker | null>(null);

  // Usage lives in this browser only — read it after the page loads.
  useEffect(() => {
    setUsage(loadUsage());
    setMyBroker(loadMyBroker());
    const pending = loadPendingShare();
    if (pending) {
      const c = pending.check;
      const matchedCorridor = CORRIDORS.find((x) => corridorLabel(x) === c.corridor)?.id ?? "ng-gh";
      setForm({
        corridor: matchedCorridor,
        exporterName: c.exporterName ?? "",
        importerName: c.importerName ?? "",
        packingExporterName: c.packingExporterName ?? "",
        goodsDescription: c.goods ?? "",
        hsCode: c.hsCode ?? "",
        declaredValue: c.declaredValue ?? "",
        currency: c.currency ?? "USD",
        quantity: c.quantity ?? "",
        unit: c.unit ?? "kg",
        unitPrice: c.unitPrice ?? "",
        originCountry: c.originCountry ?? "Nigeria",
        destinationCountry: c.destinationCountry ?? "Ghana",
        invoiceNumber: c.invoiceNumber ?? "",
        packingListRef: c.packingListRef ?? "",
      });
      setSummary({
        verdict: c.verdict,
        passCount: c.passCount,
        flagCount: c.flagCount,
        fixCount: c.fixCount,
      });
      setFindings(
        (c.findings ?? []).map((f) => ({
          check: f.check,
          result: f.result,
          explanation: f.explanation,
          confidence: "high",
          source: "rules",
        })),
      );
      setSavedCheck(c);
      setCheckId(pending.checkId ?? null);
      if (pending.expiresInDays) setShareExpiryDays(pending.expiresInDays);
    }

    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then(async (d) => {
        if (d.usage) setUsage(mirrorUsage(d.usage));
        const isAuthed = Boolean(d.signedIn && d.email);
        setSignedIn(isAuthed);
        if (isAuthed && pending) {
          clearPendingShare();
          if (pending.intent === "copy-link") {
            setShareBusy(true);
            const res = await requestShareLink(pending.check, {
              checkId: pending.checkId ?? null,
              expiresInDays: pending.expiresInDays ?? 14,
            });
            setShareBusy(false);
            if (res.ok && res.shareUrl) {
              setSharedUrl(res.shareUrl);
              requestAnimationFrame(() => {
                resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              });
            } else if (res.error) {
              setShareError(res.error);
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  // Opening the checker from a product link (a homepage dropdown) pre-fills
  // that corridor and good — the visitor only types the rest of the form.
  // Runs once, in the browser only: /check?corridor=ng-gh&goods=Dried%20groundnuts
  const prefilled = useRef(false);
  useEffect(() => {
    if (prefilled.current) return;
    prefilled.current = true;
    const params = new URLSearchParams(window.location.search);
    const corridorParam = params.get("corridor") ?? "";
    const goodsParam = params.get("goods") ?? "";
    const hsParam = (params.get("hs") ?? "").replace(/[^0-9]/g, "");
    if (!corridorParam && !goodsParam && !hsParam) return;
    const product = goodsParam ? findProduct(goodsParam) : undefined;
    let corridorId = "";
    if (corridorParam && isKnownCorridor(corridorParam)) {
      corridorId = corridorParam;
    }
    if (product) {
      corridorId =
        corridorId && product.corridors.includes(corridorId)
          ? corridorId
          : product.corridors[0];
    }
    if (!corridorId && hsParam) corridorId = "ng-gh";
    if (!corridorId) return;
    setCorridor(corridorId);
    if (product) {
      pickGoods(product.name);
    } else if (hsParam.length >= 4) {
      // A code carried over from the HS lookup: fill the code, and pick
      // the first product on this corridor with that code when there is one.
      const code4 = hsParam.slice(0, 4);
      const match = productsForCorridor(corridorId).find(
        (p) => p.hs === code4,
      );
      if (match) {
        pickGoods(match.name);
        if (hsParam.length > 4) setForm((f) => ({ ...f, hsCode: hsParam }));
      } else {
        setForm((f) => ({ ...f, hsCode: hsParam }));
        setGoodsPick("other");
      }
    }
  }, []);

  // A saved broker profile fills the broker's name and usual route,
  // so a broker stops typing the same details on every check.
  // A link that pre-fills the checker (product, HS code) wins instead.
  const profileApplied = useRef(false);
  useEffect(() => {
    if (profileApplied.current) return;
    profileApplied.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("corridor") || params.get("goods") || params.get("hs")) return;
    const profile = loadBrokerProfile();
    if (!profile) return;
    if (profile.usualCorridor && isKnownCorridor(profile.usualCorridor)) {
      setCorridor(profile.usualCorridor);
    }
    if (profile.name) {
      setForm((f) => ({
        ...f,
        exporterName: f.exporterName || profile.name,
        packingExporterName: f.packingExporterName || profile.name,
      }));
    }
  }, []);

  const outOfChecks = usage !== null && !canCheck(usage);

  function counterText(u: Usage): string {
    if (u.plan === "broker") return "Broker plan — unlimited checks";
    const free = freeLeft(u);
    if (free > 0) {
      return `Free checks left: ${free} of ${FREE_CHECKS}` +
        (u.paidChecks > 0 ? ` · plus ${u.paidChecks} paid checks` : "");
    }
    return `Checks left: ${checksLeft(u)}`;
  }

  function set(key: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  // Picking a corridor sets the origin and destination to match it.
  // The user never types them — a corridor and a different origin
  // cannot both be true, and that contradiction is what left the
  // report full of dashes.
  function setCorridor(id: string) {
    const c = findCorridor(id);
    const stale =
      goodsPick !== "" &&
      goodsPick !== "other" &&
      !productsForCorridor(c.id).some((p) => p.name === goodsPick);
    setForm((f) => ({
      ...f,
      corridor: c.id,
      originCountry: c.origin,
      destinationCountry: c.destination,
      // A good that is not on the new corridor must not stay behind.
      ...(stale ? { goodsDescription: "", hsCode: "" } : {}),
    }));
    if (stale) setGoodsPick("other");
  }

  // Which dropdown value an example (or any filled form) maps to:
  // the first product on that corridor with the form's 4-digit HS code,
  // else "other".
  function goodsPickFor(f: FormState): string {
    const code4 = f.hsCode.replace(/[^0-9]/g, "").slice(0, 4);
    if (code4) {
      const match = productsForCorridor(f.corridor).find(
        (p) => p.hs === code4,
      );
      if (match) return match.name;
    }
    return "other";
  }

  function loadExample(example: FormState) {
    setForm(example);
    setGoodsPick(goodsPickFor(example));
  }

  // Picking a good from the dropdown fills the goods description in
  // plain words and the 4-digit HS code. The user can still extend the
  // code to 6 digits in the HS field, or pick "Other goods" and type.
  function pickGoods(name: string) {
    setGoodsPick(name);
    if (name === "" || name === "other") return;
    const product = findProduct(name);
    if (!product) return;
    setForm((f) => ({
      ...f,
      goodsDescription: product.name,
      hsCode: product.hs,
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await runCheck(form);
  }

  async function runCheck(values: FormState) {
    if (usage && !canCheck(usage)) {
      setError(
        "Your free checks are done — pick a plan below to keep checking.",
      );
      return;
    }
    setLoading(true);
    setError("");
    setSummary(null);
    setFindings([]);
    setFixGuide([]);
    setAiNote("");
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as {
        summary?: CheckSummary;
        findings?: Finding[];
        fixGuide?: FixGuide[];
        aiNote?: string;
        error?: string;
        usage?: unknown;
        checkId?: string | null;
      };
      if (!res.ok) {
        setError(
          data.error ??
            "The check did not work. Please check your connection and try again.",
        );
        return;
      }
      setSummary(data.summary ?? null);
      setFindings(data.findings ?? []);
      setFixGuide(data.fixGuide ?? []);
      setAiNote(data.aiNote ?? "");
      setCheckId(data.checkId ?? null);
      setSharedUrl(null);
      setShareError("");
      // A successful check uses one check: free checks first, then paid.
      setUsage(data.usage ? mirrorUsage(data.usage as never) : useOneCheck());
      // Save this check on the device, for the "My checks" dashboard.
      // Findings ride along, so a saved check can be viewed and sent to
      // a broker as a full report later. The findings from this run are
      // passed in directly — the state has not caught up yet.
      if (data.summary) {
        const saved = saveCheck(
          currentCheck(data.summary, values, data.findings ?? []),
        );
        setSavedCheck(saved);
        setStuckDate("");
        setStuckSaved(false);
        setFixedPapersMade(false);
      }
      // The results sit below the form — on a phone they are off screen,
      // so move the page to them once they are ready.
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch {
      setError(
        "Could not reach the server. Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function checkAnother() {
    setSummary(null);
    setFindings([]);
    setFixGuide([]);
    setAiNote("");
    setError("");
    setCopied(false);
    setLinkCopied(false);
    setCheckId(null);
    setSharedUrl(null);
    setShareError("");
    setSavedCheck(null);
    setStuckDate("");
    setStuckSaved(false);
    setFixedPapersMade(false);
    setForm(EMPTY_FORM);
    setGoodsPick("");
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // This check as a saved check (without id and date, which the
  // store adds). Used both when saving after a check and when sharing
  // the result on WhatsApp straight from the results. The findings
  // from the run are passed in — the state has not caught up yet
  // when the check is saved.
  function currentCheck(
    s: CheckSummary,
    f: FormState = form,
    findingsList: Finding[] = findings,
  ): Omit<SavedCheck, "id" | "date"> {
    return {
      corridor: corridorLabel(findCorridor(f.corridor)),
      goods: f.goodsDescription,
      hsCode: f.hsCode,
      verdict: s.verdict,
      passCount: s.passCount,
      flagCount: s.flagCount,
      fixCount: s.fixCount,
      findings: findingsList.map((f) => ({
        check: f.check,
        result: f.result,
        explanation: f.explanation,
      })),
      exporterName: f.exporterName,
      importerName: f.importerName,
      quantity: f.quantity,
      unit: f.unit,
      unitPrice: f.unitPrice,
      packingExporterName: f.packingExporterName,
      declaredValue: f.declaredValue,
      currency: f.currency,
      invoiceNumber: f.invoiceNumber,
      packingListRef: f.packingListRef,
      originCountry: f.originCountry,
      destinationCountry: f.destinationCountry,
    };
  }

  // The fixed-papers data for this check, from the form and the
  // summary — the PDF builder works out the corrections itself,
  // from the user's own numbers.
  function fixedPapersData(): FixedPapersData {
    return {
      exporterName: form.exporterName,
      importerName: form.importerName,
      packingExporterName: form.packingExporterName,
      goodsDescription: form.goodsDescription,
      hsCode: form.hsCode,
      declaredValue: form.declaredValue,
      currency: form.currency,
      quantity: form.quantity,
      unit: form.unit,
      unitPrice: form.unitPrice,
      originCountry: form.originCountry,
      destinationCountry: form.destinationCountry,
      invoiceNumber: form.invoiceNumber,
      packingListRef: form.packingListRef,
      corridor: corridorLabel(findCorridor(form.corridor)),
      verdict: summary?.verdict ?? "",
      passCount: summary?.passCount ?? 0,
      flagCount: summary?.flagCount ?? 0,
      fixCount: summary?.fixCount ?? 0,
      findings: findings.map((f) => ({
        check: f.check,
        result: f.result,
      })),
      date: savedCheck?.date ?? new Date().toISOString(),
    };
  }

  // The Fix — corrected invoice + packing list as one branded PDF.
  // Only the user's own values go in; empty fields show "Add this".
  function downloadFixedPapers() {
    if (!summary) return;
    const data = fixedPapersData();
    const doc = buildFixedPapersPdf(data);
    doc.save(fixedPapersPdfFilename(data));
    if (savedCheck) {
      updateSavedCheck(savedCheck.id, { fixedPapers: true });
      setSavedCheck({ ...savedCheck, fixedPapers: true });
    }
    setFixedPapersMade(true);
  }

  // The passed certificate — when nothing needs a fix. "Passed"
  // means one thing everywhere on the site: fixCount === 0. Items
  // that need a look do not block it — they are for the broker to
  // review, and they are listed as such on the certificate.
  const certificateReady = summary !== null && summary.fixCount === 0;

  async function ensureOpaqueShareUrl(
    intent: "copy-link" | "certificate",
  ): Promise<string | null> {
    if (!summary) return null;
    if (sharedUrl) return sharedUrl;
    const check: SavedCheck = {
      ...currentCheck(summary),
      id: savedCheck?.id ?? checkId ?? "current",
      date: savedCheck?.date ?? new Date().toISOString(),
    };
    if (!signedIn) {
      savePendingShare({
        check,
        checkId,
        expiresInDays: shareExpiryDays,
        intent,
        createdAt: new Date().toISOString(),
      });
      router.push("/signin?next=/check");
      return null;
    }
    setShareBusy(true);
    setShareError("");
    const res = await requestShareLink(check, {
      checkId,
      expiresInDays: shareExpiryDays,
    });
    setShareBusy(false);
    if (res.requiresAuth) {
      savePendingShare({
        check,
        checkId,
        expiresInDays: shareExpiryDays,
        intent,
        createdAt: new Date().toISOString(),
      });
      router.push("/signin?next=/check");
      return null;
    }
    if (!res.ok || !res.shareUrl) {
      setShareError(res.error ?? "Could not create a share link.");
      return null;
    }
    setSharedUrl(res.shareUrl);
    return res.shareUrl;
  }

  async function downloadCertificate() {
    if (!summary || !certificateReady) return;
    const url = await ensureOpaqueShareUrl("certificate");
    if (!url) return;
    const check = {
      ...currentCheck(summary),
      id: savedCheck?.id ?? checkId ?? "current",
      date: savedCheck?.date ?? new Date().toISOString(),
    };
    const passedChecks = findings
      .filter((f) => f.result === "pass")
      .map((f) => f.check);
    const flaggedChecks = findings
      .filter((f) => f.result === "flag")
      .map((f) => f.check);
    const data = {
      goodsDescription: form.goodsDescription,
      hsCode: form.hsCode,
      corridor: corridorLabel(findCorridor(form.corridor)),
      exporterName: form.exporterName,
      verdict: summary.verdict,
      passCount: summary.passCount,
      flagCount: summary.flagCount,
      fixCount: summary.fixCount,
      passedChecks,
      flaggedChecks,
      shareUrl: url,
      date: check.date,
    };
    const doc = buildPassedCertificatePdf(data);
    doc.save(certificatePdfFilename(data));
  }

  // Save the date this pack got stuck, on the saved check.
  function saveStuckDate() {
    if (!savedCheck || !stuckDate) return;
    if (updateSavedCheck(savedCheck.id, { stuckSince: stuckDate })) {
      setSavedCheck({ ...savedCheck, stuckSince: stuckDate });
      setStuckSaved(true);
    }
  }

  // Send this pack to the broker the exporter saved on their
  // dashboard. WhatsApp when a number is saved, email when only an
  // email is saved, otherwise the normal WhatsApp share.
  function sendToMyBrokerHref(): string {
    if (!summary) return "#";
    const check = {
      ...currentCheck(summary),
      id: "current",
      date: savedCheck?.date ?? new Date().toISOString(),
    };
    const text = whatsappReportText(check);
    const digits = myBrokerPhoneDigits(myBroker);
    if (digits) {
      return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
    }
    if (myBroker?.email) {
      return `mailto:${myBroker.email}?subject=${encodeURIComponent(
        `Paperwork check — ${form.goodsDescription || "shipment"}`,
      )}&body=${encodeURIComponent(text)}`;
    }
    return whatsappReportUrl(check);
  }

  // The full broker report as a PDF, right here on the results —
  // the visitor no longer has to open the dashboard to get it.
  function downloadPdf() {
    if (!summary) return;
    const check = {
      ...currentCheck(summary),
      id: "current",
      date: new Date().toISOString(),
    };
    const doc = buildCheckReportPdf(check);
    doc.save(checkReportPdfFilename(check));
  }

  // Short plain-text summary for the broker: verdict, counts, and the
  // items that must be fixed or looked at. Nothing else is shared.
  function buildCopyText(): string {
    const lines: string[] = [
      `Jumcart Trade check — ${form.goodsDescription || "shipment"} (${corridorLabel(findCorridor(form.corridor))})`,
      `Verdict: ${summary?.verdict ?? ""}`,
      `${summary?.passCount ?? 0} pass · ${summary?.flagCount ?? 0} need a look · ${summary?.fixCount ?? 0} need a fix`,
      "",
    ];
    const fixes = findings.filter((f) => f.result === "fix");
    const flags = findings.filter((f) => f.result === "flag");
    if (fixes.length > 0) {
      lines.push("Must fix:");
      fixes.forEach((f) => lines.push(`- ${f.check}: ${f.explanation}`));
      lines.push("");
    }
    if (flags.length > 0) {
      lines.push("Needs a look:");
      flags.forEach((f) => lines.push(`- ${f.check}: ${f.explanation}`));
      lines.push("");
    }
    lines.push(
      "Checked on Jumcart Trade — your broker makes the final call.",
    );
    return lines.join("\n");
  }

  async function copyForBroker() {
    const text = buildCopyText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: fall back to a temporary text box.
      const box = document.createElement("textarea");
      box.value = text;
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      document.body.removeChild(box);
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2500);
  }

  // One-tap fix: fill the corrected value the checker suggested and
  // run the check again with it.
  async function applySuggestion(s: CheckSuggestion) {
    const next: FormState = { ...form, [s.field]: s.value };
    setForm(next);
    setGoodsPick(goodsPickFor(next));
    await runCheck(next);
  }

  // The "how to fix it" guide for one finding, when the AI wrote one.
  function guideFor(check: string): FixGuide | undefined {
    return fixGuide.find((g) => g.check === check);
  }

  // A link to this exact report — created on the server for signed-in users.
  async function copyShareLink() {
    const url = await ensureOpaqueShareUrl("copy-link");
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers: fall back to a temporary text box.
      const box = document.createElement("textarea");
      box.value = url;
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      document.body.removeChild(box);
    }
    setLinkCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setLinkCopied(false), 2500);
  }

  // A document the reader understood fills the form with what it found.
  // Fields it could not read stay as the user typed them.
  function handleExtracted(fields: Partial<FormState>) {
    const next = { ...form, ...fields };
    setForm(next);
    setGoodsPick(goodsPickFor(next));
  }

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          Check your export paperwork
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Paste the key lines from your invoice and packing list. We check the
          HS code, the AfCFTA origin rule, and whether the two documents agree.
          Demo only — nothing here is filed with customs.
        </p>
        <p className="mt-3 text-lg">
          <Link href="/bulk" className="font-semibold text-gold-700 underline">
            Checking more than one pack? Run a bulk check for brokers →
          </Link>
        </p>

        {usage && (
          <p className="mt-6 inline-block rounded-full border border-gold-200 bg-gold-100/60 px-5 py-2 text-sm font-bold text-navy-900">
            {counterText(usage)}
            {usage.plan !== "broker" && (
              <>
                {" · "}
                <Link href="/pricing" className="text-gold-700 underline">
                  See pricing
                </Link>
              </>
            )}
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => loadExample(CLEAN_EXAMPLE)}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 hover:bg-gold-100/50"
          >
            Fill a clean example
          </button>
          <button
            type="button"
            onClick={() => loadExample(BROKEN_EXAMPLE)}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 hover:bg-gold-100/50"
          >
            Fill a broken example
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setGoodsPick("");
            }}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Clear the form
          </button>
        </div>

        <div className="mt-10">
          <UploadDocuments onExtracted={handleExtracted} />
        </div>

        {outOfChecks && !summary ? (
          <div className="mt-10">
            <SubscribePanel heading="Your 5 free checks are done." />
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={submit}
            className="mt-10 grid scroll-mt-24 gap-6 lg:grid-cols-2"
          >
          <div className="space-y-4 rounded-2xl border border-slate-200 p-6 shadow-card sm:p-7">
            <h2 className="font-display text-2xl font-bold text-navy-900">Invoice</h2>
            <Field label="Exporter name (invoice)" value={form.exporterName} onChange={(v) => set("exporterName", v)} placeholder="e.g. Green Harvest Agro Ltd" />
            <Field label="Importer name" value={form.importerName} onChange={(v) => set("importerName", v)} placeholder="e.g. Accra Foods Ltd" />
            <Field label="Invoice number" value={form.invoiceNumber} onChange={(v) => set("invoiceNumber", v)} placeholder="e.g. INV-2026-014" />
            <SelectField
              label="Goods on this corridor"
              id="goods-pick"
              value={goodsPick}
              onChange={pickGoods}
              options={[
                { value: "", label: "Choose goods…" },
                ...productsForCorridor(form.corridor).map((p) => ({
                  value: p.name,
                  label: `${p.name} — HS ${p.hs}`,
                })),
                { value: "other", label: "Other goods — type it below" },
              ]}
            />
            <Field label="Goods description" value={form.goodsDescription} onChange={(v) => set("goodsDescription", v)} placeholder="e.g. Dried groundnuts, 50kg bags" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="HS code (6 digits)" value={form.hsCode} onChange={(v) => set("hsCode", v)} placeholder="e.g. 120242" />
              <SelectField
                label="Currency"
                id="currency"
                value={form.currency}
                onChange={(v) => set("currency", v)}
                options={CURRENCIES.map((c) => ({ value: c, label: c }))}
              />
            </div>
            <p className="text-sm">
              <Link href="/hs-lookup" className="font-semibold text-gold-700 underline">
                Not sure of your code? Look it up →
              </Link>
            </p>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Quantity" value={form.quantity} onChange={(v) => set("quantity", v)} placeholder="e.g. 25000" />
              <SelectField
                label="Unit"
                id="unit"
                value={form.unit}
                onChange={(v) => set("unit", v)}
                options={UNITS.map((u) => ({ value: u, label: u }))}
              />
              <Field label="Unit price" value={form.unitPrice} onChange={(v) => set("unitPrice", v)} placeholder="e.g. 0.50" />
            </div>
            {(() => {
              const q = parseFloat(form.quantity.replace(/,/g, ""));
              const price = parseFloat(form.unitPrice.replace(/,/g, ""));
              const total = Number.isFinite(q) && Number.isFinite(price) ? q * price : null;
              return (
                <div className="rounded-xl bg-gold-100/60 px-4 py-3">
                  <p className="text-sm font-bold text-navy-900">
                    Total value: {total !== null ? `${form.currency} ${total.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : "—"}
                  </p>
                  <p className="text-xs text-slate-600">Quantity × unit price, counted as you type.</p>
                  {total !== null && (
                    <button type="button" onClick={() => set("declaredValue", String(Math.round(total * 100) / 100))}
                      className="mt-2 rounded-full bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white">
                      Use as declared value
                    </button>
                  )}
                </div>
              );
            })()}
            <Field label="Declared value" value={form.declaredValue} onChange={(v) => set("declaredValue", v)} placeholder="e.g. 12500" />
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 p-6 shadow-card sm:p-7">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Packing list + route
            </h2>
            <div>
              <label htmlFor="corridor" className="block text-sm font-semibold text-navy-900">
                Corridor
              </label>
              <select
                id="corridor"
                value={form.corridor}
                onChange={(e) => setCorridor(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
              >
                {CORRIDORS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {corridorLabel(c)}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-slate-600">
                Origin: {findCorridor(form.corridor).origin} · Destination:{" "}
                {findCorridor(form.corridor).destination} — set by your
                corridor.
              </p>
            </div>
            <Field label="Exporter name (packing list)" value={form.packingExporterName} onChange={(v) => set("packingExporterName", v)} placeholder="Must match the invoice name" />
            <Field label="Packing list ref" value={form.packingListRef} onChange={(v) => set("packingListRef", v)} placeholder="e.g. PL-2026-014" />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-gold-500 px-6 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60"
            >
              {loading ? "Checking your paperwork…" : "Run all 7 checks →"}
            </button>
            {loading && (
              <p className="text-center text-sm font-medium text-gold-700">
                Checking your paperwork… this takes a few seconds.
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {error}
              </p>
            )}
            <p className="text-xs leading-relaxed text-slate-500">
              Demo only. No documents are filed. Your broker makes the final
              call on every pack. Questions? Write to{" "}
              <a
                href="mailto:enquiry@jumcart.com"
                className="font-semibold text-gold-700 underline"
              >
                enquiry@jumcart.com
              </a>
              .
            </p>
          </div>

          {/* Live helper — what is missing, the value maths, the names,
              and the papers for this route. Guidance only: it never
              stops the check from running. */}
          <FormHelper form={form} />
          </form>
        )}

        {summary && (
          <section ref={resultsRef} className="mt-12 scroll-mt-24">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-600">
              Your results are ready
            </p>
            <div className="mt-3 rounded-2xl bg-navy-950 px-6 py-6 text-white shadow-lift sm:px-8">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                {summary.verdict}
              </h2>
              <p className="mt-2 text-slate-300">
                {summary.passCount} pass · {summary.flagCount} need a look ·{" "}
                {summary.fixCount} need a fix
              </p>
              {aiNote && <p className="mt-2 text-sm text-slate-400">{aiNote}</p>}
            </div>
            <div className="mt-6 space-y-4">
              {findings.map((f, i) => (
                <div
                  key={`${f.check}-${i}`}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${badge(f.result)}`}
                    >
                      {f.result}
                    </span>
                    <h3 className="font-bold text-navy-900">{f.check}</h3>
                    <span className="ml-auto text-xs text-slate-500">
                      {f.source === "ai" ? "AI check" : "Rules check"} · confidence:{" "}
                      {f.confidence}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-600">{f.explanation}</p>
                  {f.suggestion && (
                    <button
                      type="button"
                      onClick={() => applySuggestion(f.suggestion!)}
                      className="mt-3 rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                    >
                      Use {f.suggestion.label} →
                    </button>
                  )}
                  {/* AI fix guide — plain steps for this fix, when the
                      AI wrote one. Nothing appears when it could not run. */}
                  {f.result === "fix" && guideFor(f.check) && (
                    <div className="mt-4 rounded-xl border border-gold-300 bg-gold-100/50 p-4">
                      <p className="font-bold text-navy-900">How to fix it</p>
                      <ol className="mt-2 list-decimal space-y-1 pl-5 leading-relaxed text-slate-700">
                        {guideFor(f.check)!.steps.map((step, j) => (
                          <li key={j}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {fixGuide.length > 0 && (
              <p className="mt-4 text-sm font-semibold text-navy-900">
                Your licensed broker files the corrected papers — Jumcart
                Trade never files for you.
              </p>
            )}
            {/* Stuck clock — when did this pack get stuck? */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h3 className="font-bold text-navy-900">
                When did this pack get stuck? (optional)
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                A pack stuck 3 days at Apapa burns about $375. Tell us the
                day it got stuck and we show what it is burning.
              </p>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <div>
                  <label
                    htmlFor="stuck-date"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    Date it got stuck
                  </label>
                  <input
                    id="stuck-date"
                    type="date"
                    value={stuckDate}
                    onChange={(e) => {
                      setStuckDate(e.target.value);
                      setStuckSaved(false);
                    }}
                    className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200"
                  />
                </div>
                <button
                  type="button"
                  onClick={saveStuckDate}
                  disabled={!stuckDate || !savedCheck}
                  className="rounded-full bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:opacity-50"
                >
                  {stuckSaved ? "Date saved ✓" : "Save date"}
                </button>
              </div>
              {savedCheck?.stuckSince &&
                stuckDaysSince(savedCheck.stuckSince) !== null && (
                  <p className="mt-3 text-sm font-bold text-red-700">
                    {stuckText(
                      stuckDaysSince(savedCheck.stuckSince) ?? 0,
                    )}
                  </p>
                )}
            </div>

            {/* The Fix — corrected invoice + packing list */}
            <div className="mt-6 rounded-2xl border border-gold-300 bg-gold-100/50 p-6 shadow-card">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Get the fixed papers
              </h3>
              <p className="mt-2 leading-relaxed text-slate-700">
                A corrected invoice and packing list, ready for your broker
                to file. Only your own values go in — the packing-list name
                from your invoice name, and the declared value from your
                quantity times unit price. Fields that are empty show
                &ldquo;Add this&rdquo; — nothing is ever guessed.
              </p>
              <button
                type="button"
                onClick={downloadFixedPapers}
                className="mt-4 rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
              >
                Get the fixed papers (PDF) ↓
              </button>
              {fixedPapersMade && (
                <p className="mt-3 text-sm font-medium text-emerald-700">
                  Fixed papers made — find them again in My checks on your
                  dashboard.
                </p>
              )}
            </div>

            {/* Passed certificate — when nothing needs a fix */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              {certificateReady ? (
                <>
                  <h3 className="font-display text-xl font-bold text-navy-900">
                    Your pack passed the paperwork checks — get the trust report
                  </h3>
                  <p className="mt-2 leading-relaxed text-slate-600">
                    A one-page consistency report showing this pack has nothing
                    to fix. Items that need a look are listed on it, for your
                    broker to review. Show it to your buyer or your broker.
                  </p>
                  <button
                    type="button"
                    onClick={downloadCertificate}
                    className="mt-4 rounded-full bg-emerald-600 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-emerald-500"
                  >
                    Download trust report ↓
                  </button>
                </>
              ) : (
                <p className="leading-relaxed text-slate-600">
                  Fix what needs a fix first — the trust report comes when
                  nothing needs a fix. The items that need a look are for
                  your broker to review.
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={copyForBroker}
                className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
              >
                {copied ? "Copied ✓" : "Copy result for my broker"}
              </button>
              <a
                href={whatsappReportUrl(
                  {
                    ...currentCheck(summary),
                    id: savedCheck?.id ?? checkId ?? "current",
                    date: savedCheck?.date ?? new Date().toISOString(),
                  },
                  sharedUrl ?? undefined,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-emerald-600 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-emerald-500"
              >
                Send to my broker on WhatsApp →
              </a>
              <a
                href={sendToMyBrokerHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-emerald-600 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-emerald-500"
              >
                Send my pack to my broker →
              </a>
              <button
                type="button"
                onClick={downloadPdf}
                className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
              >
                Download PDF report ↓
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Share link expiration"
                  value={shareExpiryDays}
                  onChange={(e) => {
                    setShareExpiryDays(Number(e.target.value) as ShareExpiryDays);
                    setSharedUrl(null);
                  }}
                  className="rounded-full border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900"
                >
                  <option value={7}>Expires in 7 days</option>
                  <option value={14}>Expires in 14 days</option>
                  <option value={30}>Expires in 30 days</option>
                </select>
                <button
                  type="button"
                  disabled={shareBusy}
                  onClick={copyShareLink}
                  className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800 disabled:opacity-60"
                >
                  {shareBusy
                    ? "Creating link…"
                    : linkCopied
                      ? "Link copied ✓"
                      : signedIn
                        ? "Create & copy private link"
                        : "Sign in to share link →"}
                </button>
              </div>
              <a
                href={`mailto:enquiry@jumcart.com?subject=${encodeURIComponent(
                  `Broker help — ${corridorLabel(findCorridor(form.corridor))}`,
                )}&body=${encodeURIComponent(
                  [
                    "Hello Jumcart,",
                    "",
                    "Please connect me with a broker on this route.",
                    "",
                    `Corridor: ${corridorLabel(findCorridor(form.corridor))}`,
                    `Goods: ${form.goodsDescription || "—"}`,
                    `HS code: ${form.hsCode || "—"}`,
                    `Result: ${summary?.verdict ?? ""}`,
                    `${summary?.passCount ?? 0} pass · ${summary?.flagCount ?? 0} need a look · ${summary?.fixCount ?? 0} need a fix`,
                    "",
                    "Thank you.",
                  ].join("\n"),
                )}`}
                className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
              >
                Ask a broker on this corridor →
              </a>
              <Link
                href="/dashboard"
                className="rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white shadow-card transition hover:bg-navy-800"
              >
                See it in my dashboard →
              </Link>
              <button
                type="button"
                onClick={checkAnother}
                className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
              >
                Check another file
              </button>
              <Link
                href="/contact"
                className="rounded-full border border-slate-300 px-7 py-3.5 font-semibold text-navy-900 transition hover:border-gold-500"
              >
                Talk to us about this file
              </Link>
            </div>
            {copied && (
              <p className="mt-3 text-sm font-medium text-emerald-700">
                Copied — paste it into WhatsApp or email for your broker.
              </p>
            )}
            {sharedUrl && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                <span className="font-semibold">Private share link ready (expires in {shareExpiryDays} days): </span>
                <a href={sharedUrl} target="_blank" rel="noopener noreferrer" className="underline break-all">
                  {sharedUrl}
                </a>
              </div>
            )}
            {shareError && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-700">
                {shareError}
              </p>
            )}
            {!myBroker?.phone && !myBroker?.email && (
              <p className="mt-3 text-sm text-slate-500">
                Save your broker&apos;s number on your dashboard and
                &ldquo;Send my pack to my broker&rdquo; goes straight to
                them.
              </p>
            )}

            <PapersChecklist corridorId={form.corridor} />
          </section>
        )}
      </main>
    </div>
  );
}
