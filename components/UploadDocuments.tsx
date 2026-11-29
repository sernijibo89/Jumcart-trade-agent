"use client";

// Upload an invoice or packing list and let the phone read it.
// Everything happens in the browser: images are read with tesseract.js,
// PDFs are turned into images with pdf.js and then read the same way.
// No server, no keys, nothing leaves the phone.
// The parent owns the check form — this component only reports what it
// found through onExtracted, and the parent fills the form.

import { useRef, useState } from "react";
import type { Worker as TesseractWorker } from "tesseract.js";
import {
  extractShipmentFields,
  type ExtractedFields,
} from "@/lib/extract";

const PDF_WORKER_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// Invoices and packing lists are short; reading more pages than this
// costs time for nothing.
const MAX_PDF_PAGES = 5;

type Status = "idle" | "reading" | "done" | "error";

export default function UploadDocuments({
  onExtracted,
}: {
  onExtracted: (fields: Partial<ExtractedFields>) => void;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [fileName, setFileName] = useState("");
  const [found, setFound] = useState<string[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function readTextFromImage(
    image: string,
    worker: TesseractWorker,
  ): Promise<string> {
    const { data } = await worker.recognize(image);
    return data.text || "";
  }

  async function handleFile(file: File) {
    setFileName(file.name);
    setStatus("reading");
    setError("");
    setNote("");
    setFound([]);
    setMissing([]);

    try {
      // Loaded here, not at the top of the file, so the server never
      // touches these browser-only libraries.
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");

      let text = "";
      try {
        if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
          const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
          pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
          const bytes = new Uint8Array(await file.arrayBuffer());
          const pdf = await pdfjs.getDocument({ data: bytes }).promise;
          const pages = Math.min(pdf.numPages, MAX_PDF_PAGES);
          if (pdf.numPages > MAX_PDF_PAGES) {
            setNote(`This PDF has ${pdf.numPages} pages — we read the first ${MAX_PDF_PAGES}.`);
          }
          const parts: string[] = [];
          for (let n = 1; n <= pages; n++) {
            const page = await pdf.getPage(n);
            const viewport = page.getViewport({ scale: 2 });
            const canvas = document.createElement("canvas");
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            const context = canvas.getContext("2d");
            if (!context) throw new Error("canvas");
            await page.render({ canvasContext: context, viewport }).promise;
            parts.push(await readTextFromImage(canvas.toDataURL("image/png"), worker));
          }
          text = parts.join("\n");
        } else if (file.type.startsWith("image/")) {
          const url = URL.createObjectURL(file);
          try {
            text = await readTextFromImage(url, worker);
          } finally {
            URL.revokeObjectURL(url);
          }
        } else {
          throw new Error("unsupported");
        }
      } finally {
        await worker.terminate();
      }

      const result = extractShipmentFields(text);
      setFound(result.found);
      setMissing(result.missing);
      setStatus("done");
      onExtracted(result.fields);
    } catch (err) {
      if (err instanceof Error && err.message === "unsupported") {
        setError("That file type does not work here — use a JPG or PNG photo, or a PDF.");
      } else if (err instanceof Error && err.message === "canvas") {
        setError("We could not read this file — try a clearer photo.");
      } else {
        setError("We could not read this file — try a clearer photo.");
      }
      setStatus("error");
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-navy-900">
        Upload your invoice or packing list
      </h2>
      <p className="mt-2 text-slate-600">
        Take a clear photo of the paper, or upload the PDF. We read it on
        your phone — nothing is sent to a server.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          // Clear the input so the same file can be picked again.
          e.target.value = "";
          if (file) void handleFile(file);
        }}
      />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={status === "reading"}
          className="rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-navy-950 shadow-card transition hover:bg-gold-400 disabled:opacity-60"
        >
          {status === "reading" ? "Reading…" : "Choose a file"}
        </button>
        {fileName && (
          <span className="text-sm font-semibold text-navy-900">{fileName}</span>
        )}
      </div>

      {status === "reading" && (
        <p className="mt-4 flex items-center gap-3 text-slate-600">
          <span
            aria-hidden="true"
            className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-gold-500"
          />
          Reading your document…
        </p>
      )}

      {status === "error" && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
          {error}
        </p>
      )}

      {status === "done" && (
        <div className="mt-4">
          {found.length === 0 ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
              We could not find any details in this file — try a clearer
              photo, or type the details yourself below.
            </p>
          ) : (
            <>
              <p className="font-semibold text-navy-900">We found:</p>
              <ul className="mt-2 space-y-1">
                {found.map((label) => (
                  <li key={label} className="text-emerald-800">
                    ✓ {label}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-slate-600">
                The boxes below are filled with what we found. Check them —
                fix anything that looks wrong before you run the check.
              </p>
            </>
          )}
          {missing.length > 0 && found.length > 0 && (
            <>
              <p className="mt-4 font-semibold text-navy-900">
                We could not find:
              </p>
              <ul className="mt-2 space-y-1">
                {missing.map((label) => (
                  <li key={label} className="text-slate-500">
                    — {label}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-slate-600">
                Type the missing ones in the boxes below.
              </p>
            </>
          )}
          {note && <p className="mt-3 text-sm text-slate-600">{note}</p>}
        </div>
      )}
    </div>
  );
}
