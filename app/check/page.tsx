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
import { recordGuestCheckId } from "@/lib/guest-checks";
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
import CheckResultsView from "@/components/CheckResultsView";
import { loadBrokerProfile } from "@/lib/broker-profile";
import { missingFields, nameMatch, valueMath } from "@/lib/form-helper";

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
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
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
      setStep(4);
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
    setStep(3);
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
        exhausted?: boolean;
        usage?: unknown;
        guestFreeLeft?: number | null;
        checkId?: string | null;
      };
      if (!res.ok) {
        if (res.status === 402 && data.exhausted) {
          const base = usage ?? loadUsage();
          setUsage(
            mirrorUsage({
              ...base,
              freeUsed: FREE_CHECKS,
              paidChecks: 0,
            }),
          );
        }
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
      if (!data.usage && data.checkId) {
        recordGuestCheckId(data.checkId);
      }
      setSharedUrl(null);
      setShareError("");
      // A successful check uses one check: free checks first, then paid.
      if (data.usage) {
        setUsage(mirrorUsage(data.usage as never));
      } else if (typeof data.guestFreeLeft === "number") {
        const base = usage ?? loadUsage();
        setUsage(
          mirrorUsage({
            ...base,
            freeUsed: Math.max(0, FREE_CHECKS - data.guestFreeLeft),
          }),
        );
      } else {
        setUsage(useOneCheck());
      }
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
        setStep(4);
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
    setStep(1);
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
    setStep(2);
  }

  const STEPS = [
    { id: 1 as const, label: "1. Upload & Route" },
    { id: 2 as const, label: "2. Invoice & Goods" },
    { id: 3 as const, label: "3. Packing & Review" },
    { id: 4 as const, label: "4. Results & Share" },
  ];

  const missing = missingFields(form);
  const maths = valueMath(form);
  const names = nameMatch(form);

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <div className="gold-rule" />
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">
              Check your export paperwork
            </h1>
            <p className="mt-2 max-w-2xl text-base text-slate-600">
              Follow the 4 steps below to check your HS code, origin rule, and
              invoice/packing-list alignment. Demo only — nothing is filed with
              customs.
            </p>
          </div>
          {usage && (
            <div className="rounded-2xl border border-gold-200 bg-gold-100/60 px-4 py-2.5 text-sm font-bold text-navy-900">
              {counterText(usage)}
              {usage.plan !== "broker" && (
                <>
                  {" · "}
                  <Link href="/pricing" className="text-gold-700 underline">
                    Pricing
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

        {/* 4-Step Progress Bar */}
        <nav aria-label="Check steps" className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((s) => {
            const active = step === s.id;
            const disabled = s.id === 4 && !summary;
            return (
              <button
                key={s.id}
                type="button"
                disabled={disabled}
                onClick={() => setStep(s.id)}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                  active
                    ? "border-navy-900 bg-navy-900 text-white shadow-card"
                    : disabled
                      ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                      : "border-slate-200 bg-white text-navy-900 hover:border-gold-500"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </nav>

        {outOfChecks && !summary ? (
          <div className="mt-8">
            <SubscribePanel heading="Your 2 free checks are done." />
          </div>
        ) : (
          <div className="mt-8">
            {/* STEP 1: Upload, Route & Quick Presets */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-navy-900">
                        Choose your trade corridor
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Sets the origin rule and required border documents.
                      </p>
                    </div>
                    <Link
                      href="/bulk"
                      className="text-sm font-semibold text-gold-700 underline"
                    >
                      Broker bulk check →
                    </Link>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="corridor"
                        className="block text-sm font-semibold text-navy-900"
                      >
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
                    </div>
                    <div className="flex items-end">
                      <div className="w-full rounded-xl bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
                        Origin:{" "}
                        <strong className="text-navy-900">
                          {findCorridor(form.corridor).origin}
                        </strong>{" "}
                        → Destination:{" "}
                        <strong className="text-navy-900">
                          {findCorridor(form.corridor).destination}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                <UploadDocuments onExtracted={handleExtracted} />

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <h3 className="font-display text-lg font-bold text-navy-900">
                    Or try a quick demo preset
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Load a sample shipment to see how the checker catches mismatches.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => loadExample(CLEAN_EXAMPLE)}
                      className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
                    >
                      Fill a clean example
                    </button>
                    <button
                      type="button"
                      onClick={() => loadExample(BROKEN_EXAMPLE)}
                      className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500"
                    >
                      Fill a broken example
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(EMPTY_FORM);
                        setGoodsPick("");
                      }}
                      className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                      Clear form
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-full bg-gold-500 px-7 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                  >
                    Next: Invoice &amp; goods →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Invoice & Goods */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                    <h2 className="font-display text-xl font-bold text-navy-900">
                      Parties &amp; invoice
                    </h2>
                    <Field
                      label="Exporter name (invoice)"
                      value={form.exporterName}
                      onChange={(v) => set("exporterName", v)}
                      placeholder="e.g. Green Harvest Agro Ltd"
                    />
                    <Field
                      label="Importer name"
                      value={form.importerName}
                      onChange={(v) => set("importerName", v)}
                      placeholder="e.g. Accra Foods Ltd"
                    />
                    <Field
                      label="Invoice number"
                      value={form.invoiceNumber}
                      onChange={(v) => set("invoiceNumber", v)}
                      placeholder="e.g. INV-2026-014"
                    />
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
                    <Field
                      label="Goods description"
                      value={form.goodsDescription}
                      onChange={(v) => set("goodsDescription", v)}
                      placeholder="e.g. Dried groundnuts, 50kg bags"
                    />
                  </div>

                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                    <h2 className="font-display text-xl font-bold text-navy-900">
                      HS code &amp; valuation
                    </h2>
                    <div className="grid grid-cols-2 gap-4">
                      <Field
                        label="HS code (6 digits)"
                        value={form.hsCode}
                        onChange={(v) => set("hsCode", v)}
                        placeholder="e.g. 120242"
                      />
                      <SelectField
                        label="Currency"
                        id="currency"
                        value={form.currency}
                        onChange={(v) => set("currency", v)}
                        options={CURRENCIES.map((c) => ({ value: c, label: c }))}
                      />
                    </div>
                    <p className="text-sm">
                      <Link
                        href="/hs-lookup"
                        className="font-semibold text-gold-700 underline"
                      >
                        Not sure of your code? Look it up →
                      </Link>
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      <Field
                        label="Quantity"
                        value={form.quantity}
                        onChange={(v) => set("quantity", v)}
                        placeholder="25000"
                      />
                      <SelectField
                        label="Unit"
                        id="unit"
                        value={form.unit}
                        onChange={(v) => set("unit", v)}
                        options={UNITS.map((u) => ({ value: u, label: u }))}
                      />
                      <Field
                        label="Unit price"
                        value={form.unitPrice}
                        onChange={(v) => set("unitPrice", v)}
                        placeholder="0.50"
                      />
                    </div>
                    {(() => {
                      const q = parseFloat(form.quantity.replace(/,/g, ""));
                      const price = parseFloat(form.unitPrice.replace(/,/g, ""));
                      const total =
                        Number.isFinite(q) && Number.isFinite(price)
                          ? q * price
                          : null;
                      return (
                        <div className="rounded-xl bg-gold-100/60 px-4 py-3">
                          <p className="text-sm font-bold text-navy-900">
                            Calculated total:{" "}
                            {total !== null
                              ? `${form.currency} ${total.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
                              : "—"}
                          </p>
                          {total !== null && (
                            <button
                              type="button"
                              onClick={() =>
                                set(
                                  "declaredValue",
                                  String(Math.round(total * 100) / 100),
                                )
                              }
                              className="mt-2 rounded-full bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white"
                            >
                              Use as declared value
                            </button>
                          )}
                        </div>
                      );
                    })()}
                    <Field
                      label="Declared value"
                      value={form.declaredValue}
                      onChange={(v) => set("declaredValue", v)}
                      placeholder="e.g. 12500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-navy-900"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="rounded-full bg-gold-500 px-7 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
                  >
                    Next: Packing list &amp; review →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Packing List & Pre-Check Readiness Table */}
            {step === 3 && (
              <form ref={formRef} onSubmit={submit} className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                    <h2 className="font-display text-xl font-bold text-navy-900">
                      Packing list details
                    </h2>
                    <Field
                      label="Exporter name (packing list)"
                      value={form.packingExporterName}
                      onChange={(v) => set("packingExporterName", v)}
                      placeholder="Must match the invoice name"
                    />
                    <Field
                      label="Packing list ref"
                      value={form.packingListRef}
                      onChange={(v) => set("packingListRef", v)}
                      placeholder="e.g. PL-2026-014"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-2 w-full rounded-full bg-gold-500 px-6 py-3.5 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60"
                    >
                      {loading
                        ? "Checking your paperwork…"
                        : "Run all 7 checks →"}
                    </button>
                    {error && (
                      <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                      >
                        {error}
                      </p>
                    )}
                  </div>

                  {/* Pre-check readiness table */}
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
                    <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
                      <h2 className="font-display text-xl font-bold text-navy-900">
                        Pre-check readiness
                      </h2>
                      <p className="text-xs text-slate-600">
                        Guidance only — you can run the check anytime.
                      </p>
                    </div>
                    <table className="w-full text-left text-sm">
                      <tbody className="divide-y divide-slate-100">
                        <tr>
                          <th className="px-6 py-3.5 font-semibold text-navy-900">
                            Key fields
                          </th>
                          <td className="px-6 py-3.5">
                            {missing.length === 0 ? (
                              <span className="font-semibold text-emerald-700">
                                Ready (all filled)
                              </span>
                            ) : (
                              <span className="font-semibold text-amber-700">
                                {missing.length} missing (
                                {missing.map((m) => m.label).join(", ")})
                              </span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-6 py-3.5 font-semibold text-navy-900">
                            Value maths
                          </th>
                          <td className="px-6 py-3.5">
                            {maths === null ? (
                              <span className="text-slate-500">
                                Add quantity, unit price &amp; value
                              </span>
                            ) : maths.matches ? (
                              <span className="font-semibold text-emerald-700">
                                Matches ({maths.expected.toLocaleString("en-US")})
                              </span>
                            ) : (
                              <span className="font-semibold text-amber-700">
                                Mismatch: {maths.expected.toLocaleString("en-US")}{" "}
                                vs {maths.declared.toLocaleString("en-US")}
                              </span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-6 py-3.5 font-semibold text-navy-900">
                            Exporter names
                          </th>
                          <td className="px-6 py-3.5">
                            {names.state === "incomplete" ? (
                              <span className="text-slate-500">
                                Add both invoice &amp; packing-list names
                              </span>
                            ) : names.state === "match" ? (
                              <span className="font-semibold text-emerald-700">
                                Names match
                              </span>
                            ) : (
                              <span className="font-semibold text-red-700">
                                Mismatch ({names.invoice} vs {names.packing})
                              </span>
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-navy-900"
                  >
                    ← Back to invoice &amp; goods
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: Results, Report & Share */}
            {step === 4 && summary && (
              <div ref={resultsRef as never} className="scroll-mt-24">
                <CheckResultsView
                  summary={summary}
                  findings={findings}
                  fixGuide={fixGuide}
                  aiNote={aiNote}
                  form={form}
                  savedCheck={savedCheck}
                  myBroker={myBroker}
                  signedIn={signedIn}
                  shareExpiryDays={shareExpiryDays}
                  onChangeExpiry={(days) => {
                    setShareExpiryDays(days);
                    setSharedUrl(null);
                  }}
                  sharedUrl={sharedUrl}
                  shareBusy={shareBusy}
                  shareError={shareError}
                  linkCopied={linkCopied}
                  copied={copied}
                  stuckDate={stuckDate}
                  stuckSaved={stuckSaved}
                  fixedPapersMade={fixedPapersMade}
                  whatsappHref={whatsappReportUrl(
                    {
                      ...currentCheck(summary),
                      id: savedCheck?.id ?? checkId ?? "current",
                      date: savedCheck?.date ?? new Date().toISOString(),
                    },
                    sharedUrl ?? undefined,
                  )}
                  brokerHref={sendToMyBrokerHref()}
                  onStuckDateChange={(v) => {
                    setStuckDate(v);
                    setStuckSaved(false);
                  }}
                  onSaveStuckDate={saveStuckDate}
                  onApplySuggestion={applySuggestion}
                  onCopyShareLink={copyShareLink}
                  onCopyForBroker={copyForBroker}
                  onDownloadPdf={downloadPdf}
                  onDownloadFixedPapers={downloadFixedPapers}
                  onDownloadCertificate={downloadCertificate}
                  onCheckAnother={checkAnother}
                  onEditInputs={() => setStep(2)}
                />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
