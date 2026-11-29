# Jumcart Trade

**Good goods. Stuck at the border? We fix the paperwork.**

Jumcart Trade is an AI trade agent that checks export paperwork for African
SMEs. A broker or exporter pastes the key lines from an invoice and a packing
list. The agent checks the HS code, the AfCFTA rules of origin, and whether
the two documents agree — and returns a plain-word report: pass, flag, or fix
for each check.

It **never auto-submits anything**. The licensed broker always files the pack.

All five corridors are live now: **Nigeria → Ghana, Nigeria → Kenya,
Nigeria → South Africa, Ghana → Nigeria, and Kenya → Uganda** — food and
farm goods first.

## Why this matters

- More than 70% of African exporters cite bad paperwork as a main reason for
  shipment delays (International Trade Centre, 2022).
- AfCFTA covers 1.4 billion people. The paperwork is what stops small
  exporters from using it.

## Who pays

- **Licensed customs brokers and freight forwarders** — $49 per cleared
  shipment, or $199 for a 30-day pass with unlimited checks.
- **Exporters** — $10 for 1 check, or $39 for 5 checks.

A shipment stuck 3 days at Apapa burns about $375 in demurrage. One check
is $10. A lost buyer costs the whole shipment.

## What is in this repo (v0.3)

| Path | What it does |
| --- | --- |
| `app/page.tsx` | Landing page: hero, honest status line, the pain, numbers, 3 steps, sample report link, video slot (coming soon), broker/exporter doors, corridors, pricing, trust, FAQ, contact |
| `app/check/page.tsx` | Demo check form with a corridor dropdown (5 corridors); results scroll into view |
| `app/terms/page.tsx` | Terms of Service in plain English |
| `app/privacy/page.tsx` | Privacy note in plain English |
| `components/SiteHeader.tsx` | Header menu on every page (mobile-friendly) |
| `components/SiteFooter.tsx` | Footer: menu, legal links, "Jumcart is part of P. Gonze Consultancy", enquiry@jumcart.com |
| `components/CorridorCard.tsx` | Per-corridor card: status, common goods, documents tick list, print button |
| `app/api/check/route.ts` | Runs the checks using the selected corridor's pack; logs that corridor |
| `app/dashboard/page.tsx` | User dashboard: plan card with checks left, quick actions, subscribe panel, "My checks" history, "Have a code?" voucher input, "My data" (download + delete all) |
| `app/admin/page.tsx` | Admin dashboard: overview cards, checks by corridor, recent checks table, voucher generator, announcement composer ("ping users on the site") |
| `components/AnnouncementBanner.tsx` | Gold banner at the top of every page for admin announcements; dismiss per visit; live-updates across tabs |
| `components/SubscribePanel.tsx` | Checkout panel: Paystack inline, Nomba link, voucher redeem; pending-plan fallback when no checkout is set up |
| `components/VoucherRedeem.tsx` | "Have a code?" input — redeems a voucher code and credits the checks |
| `lib/payments.ts` | Payment config from env (Paystack public key, Nomba checkout URL), plan prices in cents |
| `lib/voucher.ts` | Voucher codes (server only): JT- + 6 hex chars of SHA-256(VOUCHER_SECRET + ":" + plan) |
| `lib/announcement.ts` | Announcements in localStorage (key "jumcart-trade-announcement") |
| `lib/usage.ts` | Plan + usage in localStorage (key "jumcart-trade-usage"), pending plans |
| `app/api/voucher/route.ts` | POST {plan} → {code} (needs VOUCHER_SECRET, else 503) |
| `app/api/voucher/redeem/route.ts` | POST {code} → {plan} or 400 |
| `app/api/sample-report/route.ts` | Serves the 1-page sample check report PDF |
| `lib/sample-report.ts` | The sample PDF, base64-encoded (the GitHub push tool is text-only) |
| `lib/checks.ts` | Deterministic rules: HS code, origin rule, name match, value maths — takes a corridor pack |
| `lib/ai-check.ts` | Groq AI check (strict JSON, temperature 0, 4-second timeout) |
| `lib/corridors.ts` | Five corridor packs, all live: Nigeria → Ghana, Nigeria → Kenya, Nigeria → South Africa, Ghana → Nigeria, Kenya → Uganda; documents, agro HS codes, AfCFTA list |
| `lib/supabase.ts` | Supabase clients (service role) |
| `supabase/schema.sql` | `checks` table, plus an unused `waitlist` table (the waitlist form was removed 29 Nov 2026) |

## Waitlist — removed 29 Nov 2026

The join-the-waitlist form is gone from the site: the form, the `/api/waitlist`
route and every link to it were removed because signups would not save (the
email route was never activated and the database save kept failing). Anyone
asking for a new corridor is now pointed to write to enquiry@jumcart.com. The
`waitlist` table still exists in Supabase but nothing writes to it.

## Sample report

The home page links "See a sample report — PDF" to `/api/sample-report`.
It is a 1-page PDF built from the real broken-file demo output (groundnuts,
HS 999999, mismatched names, USD 20,000 vs USD 12,500): what was wrong, what
to fix, broker files the pack. The PDF source script is
`/tmp/build-sample-report.py` (regenerate it from a fresh API response if the
checker changes); the PDF itself is embedded as base64 in
`lib/sample-report.ts` because the GitHub push tool carries text files only.

```bash
npm install
npm run dev
```

Open http://localhost:3000 — try the demo at `/check`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in what you have. The app works
without any of them: the rules check always runs.

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `GROQ_API_KEY` | Groq AI check (llama-3.3-70b-versatile). Without it, only the rules check runs. |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack inline checkout public key. The subscribe panel shows the Paystack button only when this is set. NOTE: this account is Naira-only — do not set it unless USD is enabled, or buyers will hit a currency error. |
| `NEXT_PUBLIC_NOMBA_CHECKOUT_URL` | Your full Nomba checkout link. The subscribe panel shows the Nomba button only when this is set. |
| `NEXT_PUBLIC_FLUTTERWAVE_CHECKOUT_URL` | Your full Flutterwave USD payment link. The subscribe panel shows the Flutterwave button only when this is set. This is the USD route. |
| `ADMIN_PASSWORD` | Password that opens /admin (server only, Secret type). The admin dashboard stays locked until this is set. |
| `DASHBOARD_PASSWORD` | Password that opens /dashboard (server only, Secret type). My dashboard stays locked until this is set. |
| `VOUCHER_SECRET` | Server-only secret for voucher codes (pick a long random string). Without it, `/api/voucher` returns 503. |

## Database

Run `supabase/schema.sql` in the Supabase SQL Editor. It creates:

- `checks` (id, corridor, hs_code, result jsonb, created_at)
- `waitlist` (name, company, email, role broker/exporter/other, corridor, created_at) — unused since the form was removed 29 Nov 2026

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

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel: Add New → Project → pick the repo → Deploy.
3. Add the environment variables above in Project Settings → Environment
   Variables, then redeploy.
4. Run `supabase/schema.sql` in the Supabase SQL Editor.

## What it does not do

- It never files anything with customs. The broker files every pack.
- It never invents values, codes, or names. If a field is missing, it says so.
- It never certifies a title, a code, or an origin. It flags what a human
  must confirm.

## v0.5 — pages, pricing, dashboard

- Every menu item is now its own page: /how-it-works, /corridors, /pricing,
  /contact. The home "How it works" section is one pictorial diagram
  (components/HowItWorksDiagram.tsx): five nodes, arrows, short labels only.
- Pricing (suggested starting prices): Free demo (1 free check), Exporter
  $5 per check, Broker $25 per cleared shipment. No monthly fee, no setup
  fee. Prices are labelled "Suggested price" and can be agreed differently
  for volume.
- "My checks" dashboard (/dashboard): the user's own checks, saved in this
  browser only (localStorage key "jumcart-trade-checks", last 20). The check
  page saves each successful check, and offers "Copy result for my broker"
  plus "See it in my dashboard".

## v0.6 — 5 free checks, $5 packs, subscribe flow, full dashboard

- Free plan is now 5 free demo checks (not 1). Exporter: $5 for 5 checks.
  Broker: $25 per cleared shipment, unlimited checks. All three are labelled
  "Suggested price" on the Pricing page.
- Usage lives in this browser only (localStorage key "jumcart-trade-usage":
  freeUsed, paidChecks, paidBought, plan, justSubscribed). Every successful
  check uses one check — free checks first, then paid pack checks.
- The check page shows "Free checks left: X of 5" (or "Checks left: X" /
  "Broker plan — unlimited checks"). Out of checks, the form is replaced by
  a subscribe panel ($5 pack / broker plan); picking a plan opens the
  dashboard. Demo checkout only — no payment is taken yet, and the dashboard
  says so in plain words.
- Dashboard (/dashboard) rebuilt: plan badge, plan card with checks used vs
  left and a progress bar, quick actions, subscribe/upgrade card, and the
  "My checks" history (localStorage key "jumcart-trade-checks", last 20).
  "Dashboard" is now in the header menu too.

## v0.7 — all 5 corridors live

- Nigeria → Kenya, Nigeria → South Africa, Ghana → Nigeria, and Kenya →
  Uganda are live now. Their goods, documents, and origin rules were already
  real (same agro HS codes), and the checker already ran on them. Home says
  "All 5 corridors live now"; check dropdown lists all five
  with no "opening soon" tags.

## v0.8 — final clean version: real checkout, user + admin dashboards

- No user-facing copy anywhere about the site being unfinished: no "demo
  checkout", no "not connected", no "until the database". The home status
  strip now says only what is true: rules check live, 5 corridors live,
  7 checks on every file. The /corridors page says "Five corridors. All
  live now."
- Real checkout on the subscribe panel (components/SubscribePanel.tsx):
  Paystack inline (NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY, USD, $10 → 1000 cents,
  $199 → 19900 cents), Nomba (NEXT_PUBLIC_NOMBA_CHECKOUT_URL, opens in a
  new tab) and Flutterwave (NEXT_PUBLIC_FLUTTERWAVE_CHECKOUT_URL, USD payment
  link, opens in a new tab). Each payment button shows only when its key is
  set. A voucher code input sits under the payment-link buttons and on the
  dashboard.
- Voucher codes (lib/voucher.ts, server only): "JT-" + first 6 uppercase hex
  chars of SHA-256(VOUCHER_SECRET + ":" + plan). POST /api/voucher makes a
  code (503 without the secret); POST /api/voucher/redeem checks a code and
  credits the plan. Codes are reusable until a database tracks them —
  single-use comes with Supabase.
- User dashboard (/dashboard): "My data" card — download all your data as
  JSON, or delete everything from this device (two-tap confirm). The plan
  card shows a pending-payment notice when a plan was picked but not paid.
- Admin dashboard (/admin, linked from the footer): overview cards (checks
  run, free checks used, paid checks bought, current plan), checks by
  corridor, recent checks table, voucher generator with copy button, and
  an announcement composer that pings users on the site.
- Announcements (lib/announcement.ts, components/AnnouncementBanner.tsx):
  the admin's message shows as a gold banner at the top of every page,
  dismiss per visit, live-updates across tabs via the storage event.
  One factual line on the admin page: "Shows activity saved on this
  device."

## v0.8.1 — "My data" download is now a branded PDF

- The dashboard "My data" card downloads a real PDF, not JSON
  (lib/my-data-pdf.ts, jsPDF 2.5.2 + jspdf-autotable 3.8.4, both free
  open source). The PDF has a navy header band with "JUMCART TRADE" in
  gold, the title "My checks — your data", the download date, and
  "Jumcart is part of P. Gonze Consultancy"; a plan summary block
  (plan, checks used, checks left, free checks used x of 5, paid checks
  bought); and a table with columns Date | Corridor | Goods | Verdict |
  Pass | Flag | Fix — navy header, gold line under it, alternating row
  shading. Footer on every page: "Jumcart Trade — paperwork, checked."
  + enquiry@jumcart.com + "Page X of Y". No checks yet? The PDF still
  downloads, with the plan summary and "No checks yet — run your first
  check." File name: Jumcart-Trade-My-Data-YYYY-MM-DD.pdf.

## v0.8.2 — Saved checks open as full reports, with a broker PDF

- Every check now saves its findings too (lib/saved-checks.ts: optional
  `findings` field — old checks without findings still load). The check
  page stores the findings with each saved check.
- Each "My checks" card on the dashboard has "View report →": tap it and
  the card opens inline with every finding — a badge (Pass green /
  Needs a look gold / Needs a fix red) + the check name + the explanation
  in plain words. One card open at a time; tap again to hide it. A check
  saved before this version shows its counts and "Full findings were not
  saved for this check — run it again to get the complete report."
- Inside the open report, "Download this report (PDF) ↓" saves a branded
  per-check PDF (lib/check-report-pdf.ts, same navy + gold as the My-data
  PDF): header band with "JUMCART TRADE", "Paperwork check report", the
  check date; details (Goods, Corridor, HS code, Date checked); a verdict
  box with the counts; a findings table (Check | Result | What it means /
  what to fix) with the result word coloured green / gold / red and fixes
  in bold red. Footer on every page: brand line + enquiry@jumcart.com +
  "Page X of Y". File name:
  Jumcart-Trade-Check-Report-<goods-slug>-<YYYYMMDD-HHMM>.pdf. The PDF
  is made to send to a broker.

## v0.8.3 — The broker report: shipment at a glance, what to fix, next steps

- Every check now also saves the shipment details with it
  (lib/saved-checks.ts: optional exporterName, importerName, quantity,
  unit, declaredValue, currency, invoiceNumber, packingListRef,
  originCountry, destinationCountry — old checks without them still
  load, and the report shows "—" for anything missing; nothing is
  ever invented).
- The per-check PDF (lib/check-report-pdf.ts) is rebuilt as a
  professional broker report: report reference "Report JT-YYYYMMDD-HHMM"
  under the title; then "Shipment at a glance" (Goods, HS code,
  Corridor, Origin, Destination, Exporter, Importer, Quantity,
  Declared value, Invoice no., Packing list ref.); "Where you stand"
  (verdict + one plain-words status line from the counts + the counts);
  "What to fix — do this first" (numbered fix findings only, or
  "Nothing to fix."); "Needs a look"; "Already passed"; "What your
  broker should do next" (numbered steps that change with the verdict);
  and the disclaimer "This report checks paperwork only. Your licensed
  broker makes the final call before filing." Footer on every page.
  A check saved before findings existed shows the counts and "Full
  findings were not saved for this check — run it again to get the
  complete report." and skips the findings sections.
- The dashboard "View report" view groups the findings the same way:
  "What to fix" (red) first, then "Needs a look" (gold), then "Passed"
  (green) — each item keeps its badge + check name + explanation.

## v0.8.4 — Dropdowns on the check form, and two PDF fixes

- Check form (app/check/page.tsx): dropdowns only where the answer
  comes from a fixed list. NEW "Goods on this corridor" dropdown above
  the goods description — it lists the picked corridor's common goods
  ("Groundnuts (peanuts) — HS 1202" and so on) plus "Other goods —
  type it below"; picking a good fills the goods description in plain
  words and the 4-digit HS code (still editable to 6 digits). Changing
  the corridor rebuilds the goods list, and a good that is not on the
  new corridor is dropped (never kept stale). Currency is now a
  dropdown (USD, NGN, GHS, KES, ZAR) and Unit is a dropdown (kg,
  tonnes, bags, cartons, pieces, litres). Origin and destination are
  no longer typed — a plain line under the corridor dropdown shows
  "Origin: … · Destination: … — set by your corridor." Names, invoice
  number, packing list ref, quantity, declared value and unit price
  stay as free inputs: they change every shipment. The submit button
  now says "Run all 7 checks →" — one tap runs everything at once.
  The clean/broken example buttons still fill the form, including the
  goods dropdown (broken example HS 999999 maps to "Other goods").
- PDF fixes (lib/check-report-pdf.ts): the "Shipment at a glance"
  table header now reads "Item | Details" (it wrongly read "Item |
  What it means / what to fix"). When a check has no saved findings,
  the broker steps now say "1. Run the check again to get the full
  findings. 2. Review them with your broker, then file the pack with
  the clean report attached." — they no longer point at a "Needs a
  look" section that does not exist in that PDF. The grouped sections
  (What to fix / Needs a look / Already passed) are unchanged for
  checks with findings.

## v0.8.5 — 13 more HS codes, 33 in total

- The list of farm-goods HS codes (lib/corridors.ts) grew from 20 to
  33. The 13 new codes were checked against published HS lists: 0305
  Fish, dried, salted or smoked; 0409 Natural honey; 0702 Tomatoes;
  0703 Onions, shallots and garlic; 0802 Other nuts, such as kola
  nuts; 0807 Melons and pawpaws; 0905 Vanilla; 0910 Ginger, turmeric
  and other spices; 1007 Grain sorghum; 1008 Millet and other
  cereals; 1206 Sunflower seeds; 1211 Plants for medicine and
  perfume, such as hibiscus; 1515 Other vegetable oils, such as shea
  butter. Vanilla (0905) is in the master list only — no corridor
  lists it, but the checker still knows it if a user types it.
- Corridor lists gained the new codes that fit them: Nigeria → Kenya
  +0910, 1007, 1008, 1515; Nigeria → South Africa +0910, 1007, 1008,
  1211; Ghana → Nigeria +0702, 0703, 0807, 0802, 1515; Kenya →
  Uganda +0305, 0409, 1007, 1008, 1206. Nigeria → Ghana already lists
  every code, so it picked all 13 up on its own. The goods dropdown,
  the "All farm-goods codes we know" section and the checker all read
  the same lists, so they show the new codes with no other change.
  Nothing else changed.

## v0.8.17 — Clickable products, shorter corridors page

- Homepage dropdown products are now links: tapping a product opens /check with that corridor and good already picked — the visitor only types the rest of the form. The checker reads `?corridor=…&goods=…` from the link when it loads (browser only, no server change).
- Corridors page: the long "Common goods on this route" code-chip list is gone from every card. Each card now has one line — "See all N products on this route →" — pointing back to the homepage dropdowns. The "All farm-goods codes we know" reference list at the bottom of the page stays, as does the print checklist (it still lists the codes).
- Homepage: the "Live counts from every exporter will show here once our shared database is connected." line is removed.

## v0.8.16 — Homepage corridors as dropdowns, ~100 products per corridor

- The homepage "Where it's loved" section is now five tap-to-open dropdowns instead of a long card list. Each header shows the route, its product count and your own checks on that corridor; opening one lists its products (name + HS code, scrollable) with a "Run a check" link.
- New product catalogue (lib/products.ts): 308 real farm and food products, each with a verified 4-digit HS code and the corridors it moves on. Per-corridor counts: Nigeria→Ghana 105, Nigeria→Kenya 104, Nigeria→South Africa 104, Ghana→Nigeria 99, Kenya→Uganda 101.
- The master HS list grew from 33 to 92 codes (verified against published HS lists, same as before: yams/cassava 0714, flours 1101–1109, oils 1507–1517, prepared fish 1604, sugar goods 1702–1704, bread/biscuits 1905, jams 2007 and more). Each corridor's goods are now derived from its products, and the check form's Goods dropdown lists product names (picking one fills the name + HS code) instead of code descriptions. The corridors page, HS lookup and print checklists pick the new codes up automatically.

## v0.8.15 — Password sign-in for both dashboards

- /admin and /dashboard now ask you to sign in first (new /signin page, navy + gold). Two server-only passwords, set in Vercel as Secrets: ADMIN_PASSWORD opens /admin, DASHBOARD_PASSWORD opens /dashboard (the admin password opens both). The session is a 7-day cookie holding a SHA-256 of "role:password" — no database, no extra secret; changing a password ends old sessions. Middleware (middleware.ts, Edge) checks the cookie; signed-out visitors are sent to /signin with ?next=.
- Buyers are not blocked: redeeming a valid voucher code signs the buyer in as a user for 7 days (POST /api/voucher/redeem sets the cookie), so they land on My dashboard after paying. The voucher-make endpoint (POST /api/voucher) now needs the admin session (401 otherwise). Sign-out links sit on both dashboards.
- IMPORTANT: both dashboards stay locked until Jibo sets the two passwords in Vercel and redeploys — the sign-in page says "not set up yet" until then. The dashboard password must be set before a buyer can reach My dashboard after redeeming a code.

## v0.8.14 — Footer menu removed, dashboards re-homed

- The footer's "Menu" column is gone — the footer is now two columns (brand blurb + Legal & contact) with the copyright bar below. Every page the menu linked to is already in the header, so no navigation is lost.
- The two dashboards that lived in that menu have new homes: "My dashboard" (/dashboard) was already in the header (desktop + mobile) — nothing to move. "Admin" (/admin) now sits as a small link in the footer bottom bar, next to "All 5 corridors live now." — discreet on purpose, because /admin still has no password gate (that fix is parked for later, per Jibo).

## v0.8.13 — USD pricing returns, Flutterwave USD payment link slot

- Prices are back in US dollars ($10 / $39 / $49 / $199, anchor $375 demurrage) — the customers are across Africa and USD is the common currency. The Naira prices (₦15,000 / ₦56,000 / ₦70,000 / ₦286,000) lasted one version (v0.8.10–v0.8.12) and are gone.
- New Flutterwave checkout slot: `NEXT_PUBLIC_FLUTTERWAVE_CHECKOUT_URL` in lib/payments.ts + a "Pay with Flutterwave" button in SubscribePanel, same manual flow as Nomba (pay on Flutterwave's page in USD, then redeem the voucher code). Flutterwave is Nigerian-founded, works in 34+ African countries, and its payment links accept USD cards — the USD route, because this Paystack account is Naira-only. The Paystack inline button stays USD in code but must stay OFF (key unset) until USD is enabled on the account. Button only appears once the link is set in Vercel.

## v0.8.12 — Waitlist removed completely

- The join-the-waitlist form is gone from the site: the form component, the `/api/waitlist` route, the homepage section, the hero button and every link and mention (corridors page, contact, footer, privacy, terms) are removed. Anyone asking for a new corridor is pointed to write to enquiry@jumcart.com. The `waitlist` table still exists in Supabase but nothing writes to it. Reason: signups would not save — the FormSubmit email route was never activated and the database save kept returning 503 even after the keys were set and the Supabase library was upgraded.

## v0.8.11 — Supabase library upgraded so the new secret keys work

- `@supabase/supabase-js` upgraded 2.45.0 → 2.119.2. The old library predates Supabase's new `sb_secret_` keys and could not use them — the live waitlist returned 503 after the keys were set. The new library accepts the new-format secret key (`SUPABASE_SERVICE_ROLE_KEY`), so no key swap is needed. Build passes 19/19 pages.

## v0.8.10 — Naira checkout: ₦15,000 / ₦56,000 / ₦70,000 / ₦286,000

- Paystack only offers Naira checkout on this account, so the site now charges in Naira: `currency: "NGN"` in SubscribePanel, amounts in kobo (lib/payments.ts `planAmountCents`), prices in lib/usage.ts (`SINGLE_PRICE` 15000, `PACK_PRICE` 56000, `BROKER_PRICE` 70000, `BROKER_MONTHLY_PRICE` 286000). New `formatNaira()` helper in lib/usage.ts — every price label on the site (pricing page, homepage FAQ/strip, terms, dashboard, admin voucher dropdown, subscribe panel) reads from the same constants. Rate used: 1 USD = ₦1,434.8 (29 Nov 2026). Anchor line: "3 days at Apapa burns about ₦538,000 in demurrage. One check is ₦15,000." The check form's declared-value currency dropdown is unchanged — that is the shipment's currency, not the checkout. Still needed before any payment works: set `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` in Vercel (Nomba link still not received).

## v0.8.9 — Homepage video swapped to the remake, pricing removed

- The homepage video slot now plays the remade 42-second explainer (YouTube embed, Unlisted: https://youtu.be/LbTog0bAyuw). Bold headlines, clear what-we-do description, soft piano ("Gymnopedie No 1" by Kevin MacLeod, CC BY 4.0), logo end card, closes with www.jumcart.com. The pricing scene is cut completely — no prices in the video. Replaces the 40-second Clear Air cut (still on YouTube as Unlisted: https://youtu.be/2iAz0mhkdDQ).

## v0.8.8 — Value-led pricing: $10 single, $39 pack, $49 broker, $199 monthly pass

- New pricing (suggested prices): Free demo stays 5 free checks, no signup.
  Shipper single check $10 for 1 check; shipper pack $39 for 5 checks
  ($7.80 a check). Broker $49 per cleared shipment, unlimited checks, with
  a promise: if a pack we pass gets rejected for a paperwork error, the
  next shipment is free. Broker monthly $199 for a 30-day pass, unlimited
  checks — a pass, not a subscription: it never renews itself, the broker
  buys it again to renew.
- The pricing page shows the value anchor next to the prices: "A shipment
  stuck 3 days at Apapa burns about $375 in demurrage. One check is $10.
  A lost buyer costs the whole shipment." (Typical port charges — demurrage
  varies by port and shipping line.) The old prices ($5 for 5 checks, $25
  per cleared shipment, "no monthly fee") are gone from the site.
- Plans are now "free" | "single" | "pack" | "broker" | "broker-monthly"
  (lib/usage.ts). The monthly pass stores its end date; when it ends, the
  plan falls back to the free plan and the paid-checks logic — it never
  stays unlimited. Paystack amounts come from lib/payments.ts
  (planAmountCents): $10 → 1000, $39 → 3900, $49 → 4900, $199 → 19900.
  Voucher codes work for all four paid plans.

## v0.8.7 — Homepage video is live

- The homepage video slot now plays the 40-second Jumcart Trade explainer (YouTube embed, Unlisted: https://youtu.be/2iAz0mhkdDQ). Flat illustration, navy + gold, music-only ("Clear Air" by Kevin MacLeod, CC BY 4.0), logo on the end card, closes with www.jumcart.com. Replaces the "coming soon" placeholder.

## v0.8.6 — WhatsApp share, HS code lookup, "Where it's loved"

- Send the report to your broker on WhatsApp (lib/share.ts): a new
  "Send to my broker on WhatsApp →" button sits in the dashboard
  check report (next to the PDF download) and in the /check results
  (next to "Copy result for my broker"). It opens wa.me with a
  plain-words summary of that check already typed — report ref,
  corridor, goods, verdict, the "What to fix" items (or "Nothing to
  fix — ready to file"), the passed count, and the line "Full PDF
  report: download it from the dashboard and attach it in this
  chat." plus the site link. No number is prefilled — WhatsApp lets
  the user pick the broker. Old checks without findings say so
  plainly and ask the user to run the check again. The text never
  claims the PDF is attached, because a WhatsApp link cannot attach
  files.
- Free HS code lookup page (/hs-lookup): type any 4, 6, 8 or 10
  digit code and get the plain-words meaning. Known codes say "This
  is a farm good. The checker covers it." Farm-goods chapters not on
  our list say so and point to the checker. Codes outside chapters
  01–24 say the checker only covers food and farm goods. The full
  list of all 33 codes sits below, with a filter box. "HS codes" is
  in the header menu and footer, and /check links to it under the HS
  code field ("Not sure of your code? Look it up →").
- "Where it's loved" on the homepage (components/LovedSection.tsx,
  lib/stats.ts): five corridor cards, each showing the corridor name,
  how many goods codes it covers (real count from its commonGoods
  list), and a "Run a check on this corridor →" link. Above the
  cards, the visitor's own checks from this device: "On this device,
  you have run X checks" and, if any, "Your most-checked corridor:
  <name>" — computed live from the same localStorage history as the
  dashboard. No counts from other exporters are shown or invented:
  the section says "Live counts from every exporter will show here
  once our shared database is connected." lib/stats.ts is the single
  place to plug Supabase counts in later.
