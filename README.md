# Jumcart Trade

**Good goods. Stuck at the border? We fix the paperwork.**

Jumcart Trade is an AI trade agent that checks export paperwork for African
SMEs. A broker or exporter pastes the key lines from an invoice and a packing
list. The agent checks the HS code, the AfCFTA rules of origin, and whether
the two documents agree — and returns a plain-word report: pass, flag, or fix
for each check.

It **never auto-submits anything**. The licensed broker always files the pack.

First corridor: **Nigeria → Ghana**, food and farm goods first.

## Why this matters

- More than 70% of African exporters cite bad paperwork as a main reason for
  shipment delays (International Trade Centre, 2022).
- AfCFTA covers 1.4 billion people. The paperwork is what stops small
  exporters from using it.

## Who pays

- **Licensed customs brokers and freight forwarders** — per cleared shipment.
- **Exporters** — per shipment after that.

## What is in this repo

| Path | What it does |
| --- | --- |
| `app/page.tsx` | Landing page: hero, 3 steps, who pays, corridor, trust, FAQ, waitlist form |
| `app/check/page.tsx` | Demo check form (invoice + packing list), with clean and broken examples |
| `app/api/check/route.ts` | Runs the checks and returns the report |
| `app/api/waitlist/route.ts` | Broker waitlist signup |
| `lib/checks.ts` | Deterministic rules: HS code, origin rule, name match, value maths |
| `lib/ai-check.ts` | Groq AI check (strict JSON, temperature 0, 4-second timeout) |
| `lib/corridors.ts` | Seeded Nigeria → Ghana rules pack: documents, agro HS codes, AfCFTA list |
| `lib/supabase.ts` | Supabase clients (service role) |
| `supabase/schema.sql` | `waitlist` and `checks` tables |

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 — try the demo at `/check`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in what you have. The app works
without any of them: the rules check always runs, and the waitlist form says
plainly that it is not connected yet.

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `GROQ_API_KEY` | Groq AI check (llama-3.3-70b-versatile). Without it, only the rules check runs. |

## Database

Run `supabase/schema.sql` in the Supabase SQL Editor. It creates:

- `waitlist` (name, company, email, role broker/exporter/other, corridor, created_at)
- `checks` (id, corridor, hs_code, result jsonb, created_at)

## Test the check API

Clean file — expect mostly pass:

```bash
curl -X POST http://localhost:3000/api/check \
  -H 'content-type: application/json' \
  -d '{"exporterName":"Green Harvest Agro Ltd","importerName":"Accra Foods Ltd","packingExporterName":"Green Harvest Agro Ltd","goodsDescription":"Dried groundnuts, 50kg bags","hsCode":"120242","declaredValue":"12500","currency":"USD","quantity":"25000","unit":"kg","unitPrice":"0.50","originCountry":"Nigeria","destinationCountry":"Ghana","invoiceNumber":"INV-2026-014","packingListRef":"PL-2026-014"}'
```

Broken file — wrong HS code, mismatched names, wrong maths. Expect flags and fixes:

```bash
curl -X POST http://localhost:3000/api/check \
  -H 'content-type: application/json' \
  -d '{"exporterName":"Green Harvest Agro Ltd","importerName":"Accra Foods Ltd","packingExporterName":"Green Harvest Trading Co","goodsDescription":"Dried groundnuts, 50kg bags","hsCode":"999999","declaredValue":"12500","currency":"USD","quantity":"25000","unit":"kg","unitPrice":"0.80","originCountry":"Nigeria","destinationCountry":"Ghana","invoiceNumber":"INV-2026-014","packingListRef":"PL-2026-014"}'
```

Waitlist (needs Supabase keys, otherwise returns a clear 503):

```bash
curl -X POST http://localhost:3000/api/waitlist \
  -H 'content-type: application/json' \
  -d '{"name":"Adaeze Okafor","company":"Okafor Freight Ltd","email":"ada@example.com","role":"broker","corridor":"ng-gh"}'
```

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel: Add New → Project → pick the repo → Deploy.
3. Add the four environment variables above in Project Settings → Environment
   Variables, then redeploy.
4. Run `supabase/schema.sql` in the Supabase SQL Editor.

## What it does not do

- It never files anything with customs. The broker files every pack.
- It never invents values, codes, or names. If a field is missing, it says so.
- It never certifies a title, a code, or an origin. It flags what a human
  must confirm.
