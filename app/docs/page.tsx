import Link from "next/link";

// The 7 checks, in the checker's own order. The same list as
// app/proof/page.tsx, in the same plain words.
const CHECKS = [
  {
    title: "All key fields filled in",
    text: "Every box on the form must be filled. If a line is missing, the check stops and says which one.",
  },
  {
    title: "HS code",
    text: "The code must be a real code for food or farm goods, and it must fit the goods and the route.",
  },
  {
    title: "Origin rules (AfCFTA, ECOWAS ETLS or EAC)",
    text: "The goods must come from a country in the trade deal for your route. If not, they do not get the low duty.",
  },
  {
    title: "Names match on both documents",
    text: "The exporter name on the invoice and on the packing list must be exactly the same.",
  },
  {
    title: "Value and quantity add up",
    text: "Unit price times quantity must equal the declared value. If the numbers do not match, one of them is wrong.",
  },
  {
    title: "Currency",
    text: "The currency must be a normal one for the route, and the same on both documents.",
  },
  {
    title: "Documents for the route",
    text: "Each route needs its own list of papers. The checker lists them, and your broker ticks each one off before filing.",
  },
];

const REQUEST_EXAMPLE = `curl -X POST https://jumcart-tade-agent.vercel.app/api/v1/check \\
  -H "x-api-key: JT-XXXXXX" \\
  -H "content-type: application/json" \\
  -d '{
    "corridor": "ng-gh",
    "exporterName": "Green Harvest Agro Ltd",
    "importerName": "Accra Foods Ltd",
    "packingExporterName": "Green Harvest Agro Ltd",
    "goodsDescription": "Dried groundnuts, 50kg bags",
    "hsCode": "120242",
    "declaredValue": "12500",
    "currency": "USD",
    "quantity": "25000",
    "unit": "kg",
    "unitPrice": "0.50",
    "originCountry": "Nigeria",
    "destinationCountry": "Ghana",
    "invoiceNumber": "INV-2026-014",
    "packingListRef": "PL-2026-014"
  }'`;

// A real response to the request above, captured from the live API.
// The ref and the share link change with every check — yours will differ.
const RESPONSE_EXAMPLE = `{
  "ok": true,
  "verdict": "needs a look",
  "checks": [
    {
      "check": "All key fields filled in",
      "result": "pass",
      "explanation": "Every key field has a value.",
      "confidence": "high",
      "source": "rules"
    },
    {
      "check": "HS code",
      "result": "pass",
      "explanation": "HS code 1202 matches \"Groundnuts (peanuts)\" \u2014 a common food and farm good on this corridor.",
      "confidence": "high",
      "source": "rules"
    },
    {
      "check": "ECOWAS ETLS rules of origin",
      "result": "pass",
      "explanation": "Nigeria and Ghana are both ECOWAS members, and these goods are farm goods grown or harvested in the origin country. They should count as Nigeria goods under ETLS. Fresh, unprocessed farm goods need no origin certificate on this route \u2014 just a plant-health certificate. Your broker still confirms the exact rule before filing.",
      "confidence": "medium",
      "source": "rules"
    },
    {
      "check": "Names match on both documents",
      "result": "pass",
      "explanation": "The exporter name on the invoice matches the name on the packing list.",
      "confidence": "high",
      "source": "rules"
    },
    {
      "check": "Value and quantity add up",
      "result": "pass",
      "explanation": "Unit price (0.5) times quantity (25000) matches the declared value (12500).",
      "confidence": "high",
      "source": "rules"
    },
    {
      "check": "Currency",
      "result": "pass",
      "explanation": "USD is a normal currency for this corridor.",
      "confidence": "high",
      "source": "rules"
    },
    {
      "check": "Documents for Nigeria to Ghana",
      "result": "flag",
      "explanation": "For this corridor you need: NEPC Exporter's Certificate; NXP Form (Nigeria Export Proceeds); Phytosanitary Certificate (plant goods); NAFDAC Export / Health Certificate; ECOWAS ETLS Certificate of Origin; Export declaration (B'Odogwu); Commercial invoice + packing list; Bill of lading / airwaybill; PPRSD plant import permit (Ghana side); FDA Ghana import permit (Ghana side); Import Declaration Form (IDF) + ICUMS declaration (Ghana side); GSA EasyPASS check (Ghana side). This check cannot see your documents \u2014 answer the paper questions below the results, and for each paper you do not have we show the official site where to get it. Your broker must tick each one off before filing.",
      "confidence": "low",
      "source": "rules"
    }
  ],
  "ref": "JT-20261130-1006",
  "shareUrl": "https://jumcart-tade-agent.vercel.app/share?d=eyJpZCI6ImFwaS0xNzk2MDMzMjEyNDQ1LWw1dTF5biIsImRhdGUiOiIyMDI2LTExLTMwVDEwOjA2OjUyLjQ0NVoiLCJjb3JyaWRvciI6Ik5pZ2VyaWEg4oaSIEdoYW5hIiwiZ29vZHMiOiJEcmllZCBncm91bmRudXRzLCA1MGtnIGJhZ3MiLCJoc0NvZGUiOiIxMjAyNDIiLCJ2ZXJkaWN0IjoiQ2hlY2sgd2l0aCB5b3VyIGJyb2tlciDigJQgYSBmZXcgdGhpbmdzIG5lZWQgYSBodW1hbiBsb29rLiIsInBhc3NDb3VudCI6NiwiZmxhZ0NvdW50IjoxLCJmaXhDb3VudCI6MCwiZmluZGluZ3MiOlt7ImNoZWNrIjoiQWxsIGtleSBmaWVsZHMgZmlsbGVkIGluIiwicmVzdWx0IjoicGFzcyIsImV4cGxhbmF0aW9uIjoiRXZlcnkga2V5IGZpZWxkIGhhcyBhIHZhbHVlLiJ9LHsiY2hlY2siOiJIUyBjb2RlIiwicmVzdWx0IjoicGFzcyIsImV4cGxhbmF0aW9uIjoiSFMgY29kZSAxMjAyIG1hdGNoZXMgXCJHcm91bmRudXRzIChwZWFudXRzKVwiIOKAlCBhIGNvbW1vbiBmb29kIGFuZCBmYXJtIGdvb2Qgb24gdGhpcyBjb3JyaWRvci4ifSx7ImNoZWNrIjoiRUNPV0FTIEVUTFMgcnVsZXMgb2Ygb3JpZ2luIiwicmVzdWx0IjoicGFzcyIsImV4cGxhbmF0aW9uIjoiTmlnZXJpYSBhbmQgR2hhbmEgYXJlIGJvdGggRUNPV0FTIG1lbWJlcnMsIGFuZCB0aGVzZSBnb29kcyBhcmUgZmFybSBnb29kcyBncm93biBvciBoYXJ2ZXN0ZWQgaW4gdGhlIG9yaWdpbiBjb3VudHJ5LiBUaGV5IHNob3VsZCBjb3VudCBhcyBOaWdlcmlhIGdvb2RzIHVuZGVyIEVUTFMuIEZyZXNoLCB1bnByb2Nlc3NlZCBmYXJtIGdvb2RzIG5lZWQgbm8gb3JpZ2luIGNlcnRpZmljYXRlIG9uIHRoaXMgcm91dGUg4oCUIGp1c3QgYSBwbGFudC1oZWFsdGggY2VydGlmaWNhdGUuIFlvdXIgYnJva2VyIHN0aWxsIGNvbmZpcm1zIHRoZSBleGFjdCBydWxlIGJlZm9yZSBmaWxpbmcuIn0seyJjaGVjayI6Ik5hbWVzIG1hdGNoIG9uIGJvdGggZG9jdW1lbnRzIiwicmVzdWx0IjoicGFzcyIsImV4cGxhbmF0aW9uIjoiVGhlIGV4cG9ydGVyIG5hbWUgb24gdGhlIGludm9pY2UgbWF0Y2hlcyB0aGUgbmFtZSBvbiB0aGUgcGFja2luZyBsaXN0LiJ9LHsiY2hlY2siOiJWYWx1ZSBhbmQgcXVhbnRpdHkgYWRkIHVwIiwicmVzdWx0IjoicGFzcyIsImV4cGxhbmF0aW9uIjoiVW5pdCBwcmljZSAoMC41KSB0aW1lcyBxdWFudGl0eSAoMjUwMDApIG1hdGNoZXMgdGhlIGRlY2xhcmVkIHZhbHVlICgxMjUwMCkuIn0seyJjaGVjayI6IkN1cnJlbmN5IiwicmVzdWx0IjoicGFzcyIsImV4cGxhbmF0aW9uIjoiVVNEIGlzIGEgbm9ybWFsIGN1cnJlbmN5IGZvciB0aGlzIGNvcnJpZG9yLiJ9LHsiY2hlY2siOiJEb2N1bWVudHMgZm9yIE5pZ2VyaWEgdG8gR2hhbmEiLCJyZXN1bHQiOiJmbGFnIiwiZXhwbGFuYXRpb24iOiJGb3IgdGhpcyBjb3JyaWRvciB5b3UgbmVlZDogTkVQQyBFeHBvcnRlcidzIENlcnRpZmljYXRlOyBOWFAgRm9ybSAoTmlnZXJpYSBFeHBvcnQgUHJvY2VlZHMpOyBQaHl0b3Nhbml0YXJ5IENlcnRpZmljYXRlIChwbGFudCBnb29kcyk7IE5BRkRBQyBFeHBvcnQgLyBIZWFsdGggQ2VydGlmaWNhdGU7IEVDT1dBUyBFVExTIENlcnRpZmljYXRlIG9mIE9yaWdpbjsgRXhwb3J0IGRlY2xhcmF0aW9uIChCJ09kb2d3dSk7IENvbW1lcmNpYWwgaW52b2ljZSArIHBhY2tpbmcgbGlzdDsgQmlsbCBvZiBsYWRpbmcgLyBhaXJ3YXliaWxsOyBQUFJTRCBwbGFudCBpbXBvcnQgcGVybWl0IChHaGFuYSBzaWRlKTsgRkRBIEdoYW5hIGltcG9ydCBwZXJtaXQgKEdoYW5hIHNpZGUpOyBJbXBvcnQgRGVjbGFyYXRpb24gRm9ybSAoSURGKSArIElDVU1TIGRlY2xhcmF0aW9uIChHaGFuYSBzaWRlKTsgR1NBIEVhc3lQQVNTIGNoZWNrIChHaGFuYSBzaWRlKS4gVGhpcyBjaGVjayBjYW5ub3Qgc2VlIHlvdXIgZG9jdW1lbnRzIOKAlCBhbnN3ZXIgdGhlIHBhcGVyIHF1ZXN0aW9ucyBiZWxvdyB0aGUgcmVzdWx0cywgYW5kIGZvciBlYWNoIHBhcGVyIHlvdSBkbyBub3QgaGF2ZSB3ZSBzaG93IHRoZSBvZmZpY2lhbCBzaXRlIHdoZXJlIHRvIGdldCBpdC4gWW91ciBicm9rZXIgbXVzdCB0aWNrIGVhY2ggb25lIG9mZiBiZWZvcmUgZmlsaW5nLiJ9XSwiZXhwb3J0ZXJOYW1lIjoiR3JlZW4gSGFydmVzdCBBZ3JvIEx0ZCIsImltcG9ydGVyTmFtZSI6IkFjY3JhIEZvb2RzIEx0ZCIsInF1YW50aXR5IjoiMjUwMDAiLCJ1bml0Ijoia2ciLCJ1bml0UHJpY2UiOiIwLjUwIiwicGFja2luZ0V4cG9ydGVyTmFtZSI6IkdyZWVuIEhhcnZlc3QgQWdybyBMdGQiLCJkZWNsYXJlZFZhbHVlIjoiMTI1MDAiLCJjdXJyZW5jeSI6IlVTRCIsImludm9pY2VOdW1iZXIiOiJJTlYtMjAyNi0wMTQiLCJwYWNraW5nTGlzdFJlZiI6IlBMLTIwMjYtMDE0Iiwib3JpZ2luQ291bnRyeSI6Ik5pZ2VyaWEiLCJkZXN0aW5hdGlvbkNvdW50cnkiOiJHaGFuYSJ9",
  "plan": "free",
  "checksLeft": 4,
  "aiNote": "AI double-check is off for now. The 7 rules checks above are the full result.",
  "aiUsed": false
}`;

const PLANS = [
  {
    plan: "Free",
    price: "Free",
    checks: "5 checks in total",
    note: "One key, shared by everyone who has it — first come, first served.",
  },
  {
    plan: "Single check",
    price: "$10",
    checks: "1 check",
    note: "One pack, one answer.",
  },
  {
    plan: "Pack of 5",
    price: "$39",
    checks: "5 checks",
    note: "$7.80 a check.",
  },
  {
    plan: "Broker",
    price: "$49 per cleared shipment",
    checks: "Unlimited checks",
    note: "For brokers who clear packs every week.",
  },
  {
    plan: "Broker monthly",
    price: "$199 for 30 days",
    checks: "Unlimited checks for 30 days",
    note: "The 30 days start on your first check. It never renews itself.",
  },
];

const ERRORS = [
  {
    code: "400",
    when: "The request body is not valid JSON.",
    what: "Send valid JSON. The fields are listed above.",
  },
  {
    code: "401",
    when: "The key is missing, or it does not match any plan.",
    what: "Put your key in the x-api-key header. Check it letter by letter — keys are case-sensitive.",
  },
  {
    code: "429",
    when: "The key has used all its checks.",
    what: "Buy more checks. For a broker monthly key, the 30 days may have ended — buy it again to renew.",
  },
  {
    code: "503",
    when: "API keys are not set up yet.",
    what: "Nothing is wrong with your key. Try again later.",
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="gold-rule" />
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
          API and docs
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Plug the Jumcart Trade checks into your own system. Send a pack,
          get the same 7 checks the website runs, back in plain words.
        </p>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            What the API does
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
            One endpoint. You send the details of one pack — the route, the
            goods, the HS code, the value, the names on the papers — and the
            API runs the same 7 checks as the website and answers with a
            verdict: passed, needs a look, or needs a fix. It also gives you
            a share link to the full report, the same report a broker opens
            on any phone.
          </p>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
            The API never files anything for you. Your licensed broker files
            the papers — Jumcart Trade only checks them.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Get a key
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
            A key is your plan code. After you pay, Jumcart sends you your
            key. For the free key, write to{" "}
            <a
              href="mailto:enquiry@jumcart.com"
              className="font-semibold text-gold-700 underline"
            >
              enquiry@jumcart.com
            </a>{" "}
            and ask for it. One key per plan — anyone with the key can use
            it, so keep it like a password and never put it in a web link.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Auth — how to send your key
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
            Send your key in the <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">x-api-key</code> header
            on every request. Never put the key in the URL — keys in URLs
            leak into logs. Every call without a key, or with a wrong key,
            is refused.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            The endpoint
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
              POST /api/v1/check
            </code>{" "}
            — the only method. The full address is{" "}
            <code className="break-all rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
              https://jumcart-tade-agent.vercel.app/api/v1/check
            </code>
            . The request body is JSON, with the same fields as the website
            check form. Empty fields are not rejected — the checks flag
            them as fixes, exactly like the website does.
          </p>
          <p className="mt-4 font-semibold text-navy-900">
            Example request — one pack, Nigeria to Ghana
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Replace JT-XXXXXX with your real key.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-2xl bg-navy-950 p-5 text-sm leading-relaxed text-slate-100">
            {REQUEST_EXAMPLE}
          </pre>
          <p className="mt-6 font-semibold text-navy-900">
            Example answer — a real response to the request above
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Six checks passed, one needs a look (the documents check — the
            broker ticks the papers off). Nothing needs a fix, so this pack
            earns a certificate. Your ref and share link will differ.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-2xl bg-navy-950 p-5 text-sm leading-relaxed text-slate-100">
            {RESPONSE_EXAMPLE}
          </pre>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
            The answer fields: <strong>verdict</strong> is passed, needs a
            look, or needs a fix. <strong>checks</strong> is the list of 7
            findings, each with its plain-words explanation.{" "}
            <strong>ref</strong> is the report number.{" "}
            <strong>shareUrl</strong> opens the full report.{" "}
            <strong>plan</strong> is the plan your key belongs to.{" "}
            <strong>checksLeft</strong> is how many checks your key has
            left — or null when your plan is unlimited.{" "}
            <strong>aiNote</strong> says whether the AI double-check ran.{" "}
            <strong>fixGuide</strong> is the how-to-fix guide — it only
            appears when something needs a fix, with plain steps for each
            fix. It is empty when the pack is clean, or when the guide
            could not run.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            The 7 checks
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Every check runs the same 7 checks. Each one gives a plain
            answer: pass, needs a look, or fix first.
          </p>
          <ol className="mt-6 space-y-4">
            {CHECKS.map((c, i) => (
              <li
                key={c.title}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-100 font-display text-base font-bold text-navy-900">
                  {i + 1}
                </span>
                <div>
                  <p className="font-bold text-navy-900">{c.title}</p>
                  <p className="mt-1 text-slate-600">{c.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Plans and limits
          </h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 shadow-card">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-900 text-white">
                  <th className="px-5 py-3.5 font-semibold">Plan</th>
                  <th className="px-5 py-3.5 font-semibold">Price</th>
                  <th className="px-5 py-3.5 font-semibold">Checks</th>
                  <th className="px-5 py-3.5 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody>
                {PLANS.map((p) => (
                  <tr
                    key={p.plan}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-5 py-3.5 font-bold text-navy-900">
                      {p.plan}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{p.price}</td>
                    <td className="px-5 py-3.5 text-slate-700">{p.checks}</td>
                    <td className="px-5 py-3.5 text-slate-600">{p.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-500">
            A shipment stuck 3 days at Apapa burns about $375 in demurrage.
            One check is $10.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Errors, in plain words
          </h2>
          <div className="mt-6 space-y-4">
            {ERRORS.map((e) => (
              <div
                key={e.code}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <p className="font-mono text-lg font-bold text-navy-900">
                  {e.code}
                </p>
                <p className="mt-1 text-slate-600">{e.when}</p>
                <p className="mt-1 font-semibold text-navy-900">{e.what}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            How to use Jumcart Trade
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
            No code needed. The short version, for exporters and brokers:
          </p>
          <ol className="mt-6 space-y-4">
            {[
              {
                title: "Run a check",
                text: "Open the check form, fill in your pack, and run it. You get 7 checks back in plain words.",
              },
              {
                title: "Get the fix",
                text: "If something needs a fix, the site makes the corrected papers for you — a fixed invoice and packing list, ready to file.",
              },
              {
                title: "Show the certificate",
                text: "When nothing needs a fix, download the passed certificate — with the Jumcart stamp, signature and date — and show it to your buyer or your broker.",
              },
            ].map((s, i) => (
              <li
                key={s.title}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-100 font-display text-base font-bold text-navy-900">
                  {i + 1}
                </span>
                <div>
                  <p className="font-bold text-navy-900">{s.title}</p>
                  <p className="mt-1 text-slate-600">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6">
            <Link
              href="/check"
              className="inline-block rounded-full bg-gold-500 px-7 py-3 font-semibold text-navy-950 shadow-card transition hover:bg-gold-400"
            >
              Run your first check →
            </Link>
          </p>
        </section>

        <section className="mt-12 rounded-2xl border border-gold-200 bg-gold-100/50 p-7">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Honest limits
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
            <li>
              Counting your checks needs the shared database. Until it is
              connected, counting is best-effort and may miss calls — the
              docs will say so until it is fixed.
            </li>
            <li>
              Keys are shared per plan, not per person. A key for one
              broker is not possible yet — that needs accounts.
            </li>
            <li>
              The broker monthly pass starts on your first check, not on
              the day you pay.
            </li>
            <li>
              The checker reads papers, it never files them. Your licensed
              broker files — Jumcart Trade never files for you.
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
