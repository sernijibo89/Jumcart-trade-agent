// Verified certificate and licence requirements for each corridor.
// Checked 29 Nov 2026 against official agency and government sites.
// Full evidence: docs/research-corridor-documents-2026-11-29.md.
//
// A URL is listed ONLY if it was seen on the agency's own site or a
// government portal. Where no official page could be confirmed, the
// entry says so in `officialNote` and names the official place to start.
// Never put a guessed address here.
//
// Rules change fast — South Africa added Nigeria to its AfCFTA list
// only in September 2025, Kenya changed its import papers rule on
// 1 September 2026. Before any shipment, check the official page
// listed for each document, and confirm with the clearing agent or
// the agency in writing.

export interface CorridorDocumentDetail {
  id: string;
  name: string;
  /** What it is, in plain words. */
  short: string;
  whoIssues: string;
  /** Verified official link, or null when no official page could be confirmed. */
  officialUrl: string | null;
  /** Short text shown for the link, e.g. "nepc.gov.ng". Empty when officialUrl is null. */
  officialLabel: string;
  /** When the link is not the application page itself, or no page could be confirmed. */
  officialNote?: string;
  /** A second official link, where one document genuinely needs two starting points. */
  extraUrl?: { label: string; url: string };
  /** What you need to bring or prepare. */
  requirements: string[];
  /** How to get it, in order. */
  steps: string[];
  /** When the paper only applies to some goods, e.g. "Plant goods only". */
  appliesTo?: string;
  /** Cost and time — only where the official source states them. */
  costTime?: string;
  /** A corridor-specific call-out, e.g. a date a rule changed. */
  note?: string;
}

// ---- Shared entries: the same paper on several corridors. ----

const NEPC_REGISTRATION: CorridorDocumentDetail = {
  id: "nepc-registration",
  name: "NEPC Exporter's Certificate",
  short:
    "Your registration as an exporter in Nigeria. You must have it before your first shipment — without it, the origin certificate and the export declaration cannot be filed.",
  whoIssues: "Nigerian Export Promotion Council (NEPC)",
  officialUrl: "https://nepc.gov.ng/get-started/e-registration/",
  officialLabel: "nepc.gov.ng",
  requirements: [
    "Limited liability company: Certificate of Incorporation (CAC); certified true copy of the Memorandum and Articles of Association; current certified true copy of Form CAC 1.1, Section C (Particulars of Directors).",
    "Co-operative society: Certificate of Registration; bye-laws of the society.",
    "Government or NGO: Certificate of Registration (CAC); constitution; Guidance Memorandum for Applicants.",
  ],
  steps: [
    "Do the Export Readiness checker on the NEPC site.",
    "Create an account on the e-registration portal and log in.",
    "Select “Register New Certificate”, fill in your company profile and product information, and upload your documents.",
    "Pay by Remita (card, internet banking, mobile money, USSD, or at a commercial bank).",
    "Confirm the payment with your Order ID, then download and print the certificate from your account.",
  ],
  costTime: "₦13,500 for a new certificate · issued within 1 working day after payment is confirmed · valid 2 years at first, then renewed yearly",
};

const NXP_FORM: CorridorDocumentDetail = {
  id: "nxp-form",
  name: "NXP Form (Nigeria Export Proceeds)",
  short:
    "The Central Bank of Nigeria form that records your export and the return of the export money to Nigeria. It is mandatory for commercial exports and must be done before shipment.",
  whoIssues: "Your commercial bank (Central Bank of Nigeria form, through the Trade Monitoring System)",
  officialUrl: "https://bodogwu.customs.gov.ng",
  officialLabel: "bodogwu.customs.gov.ng",
  officialNote:
    "The NXP form itself is processed through your bank — no separate TRMS page could be confirmed. Start with your bank and the B'Odogwu declaration.",
  requirements: [
    "Registered exporter (NEPC certificate).",
    "Tax Identification Number (TIN).",
    "Commercial invoice and packing list.",
  ],
  steps: [
    "Process the NXP Form through your commercial bank before shipment.",
    "File the export declaration on B'Odogwu with the NXP form, invoice, packing list, and product certificates.",
  ],
};

const NAQS_PHYTO: CorridorDocumentDetail = {
  id: "naqs-phyto",
  name: "Phytosanitary Certificate (plant goods)",
  short:
    "Proof from Nigeria's plant-health office that your plants or plant goods are free of pests and meet the destination country's plant rules. One certificate covers one shipment.",
  whoIssues: "Nigeria Agricultural Quarantine Service (NAQS)",
  officialUrl: "https://naqs.gov.ng/",
  officialLabel: "naqs.gov.ng",
  officialNote:
    "Applications now run through the National Single Window (nsw.gov.ng). No NAQS-only application page could be confirmed.",
  requirements: [
    "Your NEPC exporter registration number.",
    "Exporter name and address, and the buyer's name and address in the importing country.",
    "Details of the plants or plant products for export.",
    "For the 2026 digital process: valid ID / CAC documents / TIN; bill of lading, invoice, packing list; goods available at the inspection point.",
    "The goods must pass inspection — if they fail, no certificate is given.",
  ],
  steps: [
    "Create an account on the official platform and upload your CAC, ID and TIN.",
    "Pick Export / Phytosanitary Certification and fill in the cargo, product and destination details.",
    "Pay the inspection and certification fee the system shows (cashless).",
    "NAQS officers inspect the goods (and fumigate if needed).",
    "If the goods pass, NAQS issues the certificate (digital, with QR code). Show it to Customs to release the goods.",
  ],
  costTime: "Permit issued within 3 working days (express 24–48 hours); inspection scheduled within 24 hours of the goods being available",
  appliesTo: "Plant goods only",
};

const NAFDAC_EXPORT: CorridorDocumentDetail = {
  id: "nafdac-export",
  name: "NAFDAC Export / Health Certificate",
  short:
    "The food-safety paper for processed and semi-processed food leaving Nigeria. No processed food may be exported without it.",
  whoIssues: "NAFDAC, Ports Inspection Directorate (PID)",
  officialUrl: "https://www.nafdac.gov.ng",
  officialLabel: "nafdac.gov.ng",
  officialNote:
    "No online export application page could be confirmed. Apply by email to ports@nafdac.gov.ng or in person at PID, Yaba, Lagos, or your nearest NAFDAC office.",
  requirements: [
    "Evidence of registration with NEPC.",
    "NXP Forms for commercial export.",
    "Proforma invoice and packing list.",
    "One sample of each product, and the original Certificate of Analysis.",
    "Phytosanitary Certificate from NAQS.",
    "For registered products: product registration licence; factory cGMP or GHP certificate; letter of 'No Objection' for third-party exporters; quality specification from the importing country.",
    "Application letter stating: warehouse name and address; list of products; quantity, pack size and batch number; manufacture and expiry dates; destination country; buyer's name and address.",
  ],
  steps: [
    "Write to the Director-General, NAFDAC, Attention: Director, Ports Inspection Directorate, Yaba, Lagos.",
    "Attach the documents and samples above; send by email or hand them in at PID.",
    "NAFDAC inspects your warehouse and takes samples for laboratory analysis.",
    "If all is satisfactory, NAFDAC issues the Health Certificate.",
  ],
  costTime: "FREE · allow 21 working days from submission",
  appliesTo: "Processed food only",
};

const BODOGWU_EXPORT: CorridorDocumentDetail = {
  id: "bodogwu-export",
  name: "Export declaration (B'Odogwu)",
  short:
    "The customs declaration for goods leaving Nigeria, filed on the Nigeria Customs Service system called B'Odogwu. Customs clears the goods for export after it.",
  whoIssues: "Nigeria Customs Service (NCS)",
  officialUrl: "https://bodogwu.customs.gov.ng",
  officialLabel: "bodogwu.customs.gov.ng",
  requirements: [
    "NXP Form (CBN-approved).",
    "Export declaration via B'Odogwu.",
    "Packing list and commercial invoice.",
    "Product certificates as they apply (NAFDAC for food, NAQS for farm goods).",
    "Origin documents (AfCFTA or ETLS).",
  ],
  steps: [
    "Register as an exporter with NEPC first and get a TIN.",
    "Process the NXP Form through your commercial bank before shipment.",
    "File the export declaration on B'Odogwu with the NXP form, invoice, packing list, and certificates.",
    "Customs examines the goods if required, then clears them for export.",
  ],
  costTime: "2 working days from a complete application",
};

const AFCFTA_NIGERIA: CorridorDocumentDetail = {
  id: "afcfta-nigeria",
  name: "AfCFTA Certificate of Origin",
  short:
    "The origin paper for trade under AfCFTA. You need it to claim the lower AfCFTA duty in the destination country.",
  whoIssues: "Nigeria Customs Service (NCS)",
  officialUrl: "https://coo.nigeriatradehub.gov.ng",
  officialLabel: "coo.nigeriatradehub.gov.ng",
  requirements: [
    "The goods must meet the AfCFTA origin rule for their HS code — wholly obtained in Nigeria, or changed enough in Nigeria under the product-specific rule.",
    "Final invoice, packing list, and transport document.",
    "Proof of how the goods were made in Nigeria, if asked for: bill of materials or costing sheet, supplier declarations, purchase invoice, proof of payment for imported inputs.",
    "The destination country must be ready to trade that product under AfCFTA.",
  ],
  steps: [
    "Find the HS code and check the AfCFTA origin rule for it.",
    "Check the destination country is ready to trade that product under AfCFTA and the tariff saving is real.",
    "Put together the evidence file (invoice, packing list, transport document, costing).",
    "Apply online at coo.nigeriatradehub.gov.ng — fill in exporter, buyer and shipment details, attach documents, and answer Customs' questions quickly.",
    "Collect the certificate — at present, in person at NCS Headquarters.",
  ],
  costTime: "2 working days from a complete application · valid 12 months from issue",
};

const INVOICE_PACKING: CorridorDocumentDetail = {
  id: "invoice-packing",
  name: "Commercial invoice + packing list",
  short:
    "Your own papers for the shipment: the invoice says what the buyer pays, the packing list says what is in each pack. Customs uses them to value the goods, and the origin certificate needs them as evidence.",
  whoIssues: "You, the exporter",
  officialUrl: null,
  officialLabel: "",
  officialNote: "You make these yourself — no office issues them. Keep the names, values and quantities the same on both papers.",
  requirements: [
    "Exporter and buyer names and addresses.",
    "Full description of the goods, quantity, unit price and total value.",
    "HS code, invoice number, and packing list reference.",
  ],
  steps: [
    "Write the invoice and packing list from the same numbers — names, quantities and values must match on both.",
    "Give copies to your broker and your bank for the NXP form.",
  ],
};

const BILL_OF_LADING: CorridorDocumentDetail = {
  id: "bill-of-lading",
  name: "Bill of lading / airwaybill",
  short:
    "The carrier's receipt for your goods — proof the goods were loaded, and the paper the buyer uses to collect them at the other end.",
  whoIssues: "The shipping line or airline (carrier)",
  officialUrl: null,
  officialLabel: "",
  officialNote: "Your carrier issues it when the goods are loaded — no government office issues it.",
  requirements: [
    "Book the shipment with your carrier and give them the invoice and packing list.",
    "Check the names, ports and quantities on the bill before it is issued.",
  ],
  steps: [
    "Book with your carrier.",
    "Hand over the goods with the invoice and packing list.",
    "Collect the bill of lading (sea) or airwaybill (air) once loaded.",
  ],
};

// ---- Per-corridor lists. Order: exporter-side papers first, then the
// shipment papers, then the destination-side papers. ----

export const CORRIDOR_DOCUMENTS: Record<string, CorridorDocumentDetail[]> = {
  "ng-gh": [
    NEPC_REGISTRATION,
    NXP_FORM,
    NAQS_PHYTO,
    NAFDAC_EXPORT,
    {
      id: "etls-nigeria",
      name: "ECOWAS ETLS Certificate of Origin",
      short:
        "The origin paper for trade inside ECOWAS. It lets Nigerian goods enter Ghana free of customs duty. Fresh, unprocessed farm goods do NOT need it — they only need the NAQS sanitary certificate. Processed food needs it.",
      whoIssues: "NACCIMA — after approval by the National Approvals Committee (NAC)",
      officialUrl:
        "https://nigeriainfotrade.fmiti.gov.ng/media/ETLS-Export-Guide%20(1).pdf",
      officialLabel: "FMITI ETLS export guide (PDF)",
      officialNote:
        "No NACCIMA website could be confirmed. Start from the FMITI guide, which names NACCIMA as the issuer — and confirm the current application route with NEPC or the Ministry of Foreign Affairs.",
      extraUrl: { label: "ETLS portal — etls.ecowas.int", url: "https://etls.ecowas.int/" },
      requirements: [
        "Company registered with CAC, then with NEPC; product registered with the relevant agency (NAFDAC for food, NAQS for farm produce).",
        "Industrial goods (including most processed food) need NAC approval first. One of three origin rules must be met: at least 60% of raw materials from ECOWAS; or the finished product falls under a different HS heading from its imported materials; or at least 30% value added in the region.",
        "Agricultural goods and handicrafts do NOT need an ETLS certificate — but they do need the NAQS sanitary certificate.",
      ],
      steps: [
        "Register the company (CAC, then NEPC) and the product (NAFDAC / NAQS).",
        "Apply for ETLS admission: get the form from NACCIMA, fill it in, and submit it with supporting documents and the processing fee.",
        "The NAC examines the file, visits the factory, and approves or rejects it. Approvals go to the ECOWAS Commission for confirmation.",
        "For each shipment of an approved product, get the ECOWAS/UEMOA Certificate of Origin from NACCIMA (one product type, one destination per certificate).",
        "Travel with: the ETLS Approval Letter, the ECOWAS Certificate of Origin, and the ECOWAS Export Declaration Form from Customs, plus your permits.",
      ],
      note: "The AfCFTA certificate (Nigeria Customs, coo.nigeriatradehub.gov.ng) is a separate route — confirm with GRA or your clearing agent which one they will accept for your HS code.",
    },
    BODOGWU_EXPORT,
    INVOICE_PACKING,
    BILL_OF_LADING,
    {
      id: "pprsd-import-permit",
      name: "PPRSD plant import permit (Ghana side)",
      short:
        "Ghana's own permit to bring plants or plant goods into Ghana. You must have it before the goods are shipped — apply at least 7 days before import.",
      whoIssues:
        "Plant Protection and Regulatory Services Directorate (PPRSD), Ministry of Food and Agriculture, Ghana",
      officialUrl: "https://mofa.gov.gh/site/directorates/24-technical-directorates",
      officialLabel: "mofa.gov.gh",
      officialNote:
        "No PPRSD online application page could be confirmed. Apply at the nearest regional agricultural office, the nearest official entry point, or PPRSD headquarters.",
      requirements: [
        "Importer's and exporter's names and addresses, quantity, country of origin, port of entry and means of transport, with a pro-forma invoice if needed.",
        "A phytosanitary certificate from the exporting country (Nigeria).",
      ],
      steps: [
        "Apply at least 7 days before import.",
        "Give the importer/exporter details, quantity, origin, port of entry and transport.",
        "Present the permit with the goods on arrival.",
      ],
      appliesTo: "Plant goods only",
    },
    {
      id: "fda-ghana-import",
      name: "FDA Ghana import permit (Ghana side)",
      short:
        "Ghana's food-safety permit to bring prepackaged food, or fresh fruit and vegetables, into Ghana. You apply for the electronic permit (eMDA) before import, and FDA inspects the goods on arrival.",
      whoIssues: "Food and Drugs Authority (FDA Ghana)",
      officialUrl: "https://fdaghana.gov.gh",
      officialLabel: "fdaghana.gov.gh",
      requirements: [
        "The product must be registered with FDA Ghana.",
        "Apply for the eMDA electronic permit before shipment.",
        "Imported prepackaged food must comply with Ghana Standards on labelling (GS 46:2004).",
      ],
      steps: [
        "Register the product with FDA Ghana.",
        "Apply for the eMDA import permit before shipment.",
        "FDA inspects the consignment on arrival and releases it if it passes.",
      ],
      appliesTo: "Prepackaged food and fresh fruit and vegetables",
    },
    {
      id: "ghana-idf",
      name: "Import Declaration Form (IDF) + ICUMS declaration (Ghana side)",
      short:
        "Ghana's import papers: the Import Declaration Form from the Ministry of Trade, and the customs declaration filed in ICUMS. A licensed clearing agent normally files them.",
      whoIssues: "Ministry of Trade (IDF) and Ghana Revenue Authority Customs (ICUMS)",
      officialUrl: "https://gra.gov.gh/customs/import-procedures/",
      officialLabel: "gra.gov.gh",
      officialNote:
        "No Ministry of Trade IDF application page could be confirmed — ask your clearing agent for the IDF.",
      extraUrl: {
        label: "ICUMS portal — external.unipassghana.com",
        url: "https://external.unipassghana.com/",
      },
      requirements: [
        "Original waybill or bill of lading; attested invoice; packing list.",
        "Import Declaration Form (IDF) from the Ministry of Trade.",
        "TIN from GRA or GhanaCard PIN.",
        "Permits from the right regulator for your goods — FDA and/or Ghana Standards Authority, and PPRSD for plant goods.",
      ],
      steps: [
        "Get the IDF from the Ministry of Trade and gather the invoice, packing list, bill of lading, TIN and permits.",
        "Your clearing agent submits the declaration in ICUMS.",
        "ICUMS processes it in stages: Classification → Valuation → Approval.",
        "Pay duties and taxes at a participating bank using the tax bill ICUMS generates.",
        "The goods are routed Red (physical check), Yellow (scan) or Green (released at the gate).",
      ],
    },
    {
      id: "gsa-easypass",
      name: "GSA EasyPASS check (Ghana side)",
      short:
        "Ghana Standards Authority's pre-shipment conformity check. Food was NOT on the product list seen — confirm with GSA or your clearing agent, by HS code, whether it applies to your goods.",
      whoIssues: "Ghana Standards Authority (GSA)",
      officialUrl: "https://gsa.gov.gh/nosy-pa/",
      officialLabel: "gsa.gov.gh",
      officialNote:
        "The EasyPASS application portal address could not be confirmed on gsa.gov.gh. Food is not on the EasyPASS product list seen — check with GSA by HS code before you assume it applies.",
      requirements: [
        "Only if GSA confirms your product is covered: apply directly to the Authority (from 1 July 2026).",
      ],
      steps: [
        "Ask GSA or your clearing agent whether EasyPASS applies to your goods by HS code.",
        "If it applies, apply directly to the Authority before shipment.",
      ],
      appliesTo: "Only if GSA confirms it covers your goods",
    },
  ],

  "ng-ke": [
    NEPC_REGISTRATION,
    NXP_FORM,
    NAQS_PHYTO,
    NAFDAC_EXPORT,
    AFCFTA_NIGERIA,
    {
      ...BODOGWU_EXPORT,
      note: "Keep the export declaration papers — Kenya now requires the importer to hold them for 5 years.",
    },
    INVOICE_PACKING,
    {
      ...BILL_OF_LADING,
      note: "For sea containers: also get the KRA Advance Cargo Declaration code at the port of loading.",
      extraUrl: {
        label: "KRA Advance Cargo Declaration — acd.kra.go.ke",
        url: "https://acd.kra.go.ke/home",
      },
    },
    {
      id: "kephis-import-permit",
      name: "KEPHIS Plant Import Permit (Kenya side)",
      short:
        "Kenya's own permit to bring plants or plant goods into Kenya. Get it before shipping.",
      whoIssues: "Kenya Plant Health Inspectorate Service (KEPHIS)",
      officialUrl: "https://kephis.go.ke",
      officialLabel: "kephis.go.ke",
      officialNote:
        "Apply through the IEICS system. The IEICS web address could not be confirmed — start at kephis.go.ke.",
      extraUrl: { label: "KEPHIS FAQ — kephis.go.ke/faqs-0", url: "https://kephis.go.ke/faqs-0" },
      requirements: [
        "Plant Import Permit issued by KEPHIS, applied for before shipping.",
        "Phytosanitary certificate from the country the goods come from (Nigeria).",
        "Packing list and inspection report.",
        "Always check with KEPHIS first whether the exact goods are allowed, restricted, or banned.",
      ],
      steps: [
        "Register on the KEPHIS IEICS system.",
        "Apply online for the Plant Import Permit.",
        "KEPHIS inspects the goods at the packhouse or border point.",
        "Pay the fee, then the permit is issued.",
      ],
      appliesTo: "Plant goods only",
    },
    {
      id: "kebs-destination",
      name: "KEBS destination inspection (Kenya side)",
      short:
        "Kenya's standards check on arrival. Nigeria is NOT on Kenya's PVoC list, so no PVoC certificate is issued in Nigeria — KEBS checks the goods when they arrive instead.",
      whoIssues: "Kenya Bureau of Standards (KEBS)",
      officialUrl: "https://www.kebs.org",
      officialLabel: "kebs.org",
      requirements: [
        "Goods must meet the applicable Kenya Standard or East African Standard.",
        "Labelling in English and/or Swahili, with batch numbers and expiry/production dates.",
      ],
      steps: [
        "There is nothing to get before shipping — the check happens on arrival in Kenya.",
        "Budget for it: 0.6% of the approved customs value, minimum USD 300, maximum USD 3,500 per consignment.",
        "If the goods fail the standard, they cannot enter Kenya.",
      ],
      costTime: "0.6% of customs value · min USD 300, max USD 3,500 per consignment",
      appliesTo: "Processed food (plant goods are covered by KEPHIS, not PVoC)",
    },
    {
      id: "kenya-idf",
      name: "Import Declaration Form (IDF) + customs entry (Kenya side)",
      short:
        "Kenya's import papers: the IDF lodged before shipment, and the customs entry in KRA's iCMS system on arrival. A licensed clearing agent files them.",
      whoIssues: "Kenya Revenue Authority (KRA), via KenTrade Single Window",
      officialUrl: "https://kentrade.go.ke/single-window-system",
      officialLabel: "kentrade.go.ke",
      officialNote:
        "A direct iCMS web address could not be confirmed — start at the KenTrade Single Window.",
      requirements: [
        "KRA PIN for the importer.",
        "A licensed clearing agent.",
        "Supplier's proforma invoice, product description, HS code, country of origin, quantity and value.",
        "IDF lodged before the goods are shipped.",
        "On arrival: commercial invoice, packing list, bill of lading/air waybill, licences/permits, and the KEBS certificate where it applies.",
        "Since 1 September 2026: the importer must also hold the export declaration papers from Nigeria and keep them for five years.",
      ],
      steps: [
        "Get the paperwork ready (proforma invoice, KRA PIN, HS code, value, origin).",
        "Appoint a licensed clearing agent.",
        "The agent lodges the IDF on KenTrade/iCMS before shipment.",
        "On arrival, the agent lodges the customs entry against the ship's manifest.",
        "Pay duty, VAT and levies as calculated in iCMS.",
        "KRA assigns a channel — green (release), yellow (scan and paper check), red (full physical check).",
      ],
    },
  ],

  "ng-za": [
    NEPC_REGISTRATION,
    NXP_FORM,
    {
      ...NAQS_PHYTO,
      note: "Send the original certificate with the goods.",
    },
    NAFDAC_EXPORT,
    {
      ...AFCFTA_NIGERIA,
      note: "Nigeria was added to South Africa's AfCFTA list on 12 September 2025 (retrospective from 30 May 2025). Box 11: six-digit HS code; Box 12: origin criterion code (WP/SV/SM/SX/SP/SC).",
    },
    BODOGWU_EXPORT,
    INVOICE_PACKING,
    BILL_OF_LADING,
    {
      id: "dalrrd-permit",
      name: "DALRRD plant import permit (South Africa side)",
      short:
        "South Africa's permit to bring plants or plant goods into the country. It is the real gatekeeper — get it before shipping, and send a copy to your exporter in Nigeria.",
      whoIssues: "National Plant Protection Organisation of South Africa (NPPOZA), DALRRD",
      officialUrl: "https://www.gov.za/services/export-permits-import/phytosanitary-permit",
      officialLabel: "gov.za",
      requirements: [
        "Meet the phytosanitary import conditions for that commodity and country of origin (conditions differ by product).",
        "The permit is valid for one year.",
        "A phytosanitary certificate from Nigeria is needed where the permit requires it.",
        "At the port, NPPOZA inspectors check the goods and the certificate. Goods that fail may be treated, sent back, or destroyed.",
      ],
      steps: [
        "Ask NPPOZA whether a permit is needed for your exact commodity from Nigeria.",
        "Complete the “Application for a permit for the importation of controlled goods” form and email it to PlantHealthPermits@dalrrd.gov.za — confirm the address by phone first, as three versions appear on official pages. Or deliver by hand to Office 542/543, Harvest House, 30 Hamilton Street, Arcadia, Pretoria.",
        "Pay R250 to the Department's Standard Bank account (011251735) and send proof of payment with the application.",
        "Send a copy of the issued permit to your exporter in Nigeria.",
        "On arrival, NPPOZA inspects the goods and certificate; then take the documents to SARS for final release.",
      ],
      costTime: "R250 per permit · 1–30 days to process · valid 1 year · apply at least 30 working days before arrival",
      appliesTo: "Plant goods only",
    },
    {
      id: "nrcs-loa",
      name: "NRCS Letter of Authority (South Africa side)",
      short:
        "The letter that proves a regulated product meets South Africa's compulsory specification. For food, it mainly covers fish and seafood — ordinary grains, groundnuts, fruit and most processed plant foods do not appear on the list found.",
      whoIssues: "National Regulator for Compulsory Specifications (NRCS)",
      officialUrl: "https://www.nrcs.org.za/",
      officialLabel: "nrcs.org.za",
      officialNote:
        "No direct LOA application page could be confirmed — start at nrcs.org.za and check the compulsory specifications list.",
      extraUrl: {
        label: "Compulsory specifications list",
        url: "https://www.nrcs.org.za/compulsory-specifications/technical-regulations/",
      },
      requirements: [
        "Only where a compulsory specification exists for your product — check the NRCS list first.",
        "Proof the product meets the specification (test reports).",
      ],
      steps: [
        "Check whether your product has a compulsory specification on the NRCS website.",
        "Contact the NRCS business unit for your product (Food and Associated Industries for food).",
        "Give proof the product meets the specification.",
        "NRCS issues the Letter of Authority — give it to SARS with the customs declaration.",
      ],
      appliesTo: "Fish and seafood only (for food)",
    },
    {
      id: "port-health",
      name: "Port Health inspection + labelling (South Africa side)",
      short:
        "All food entering South Africa is inspected by Port Health officers at the border, and must be labelled under Regulation R.146 of 2010. There is no certificate to apply for in advance — the labels must be right before shipping.",
      whoIssues: "Department of Health (Port Health)",
      officialUrl: null,
      officialLabel: "",
      officialNote:
        "No official Department of Health page for this could be confirmed. The rule (R.146 of 2010) is confirmed in a parliamentary record (pmg.org.za).",
      requirements: [
        "Labels must comply with R.146 of 2010 before shipping.",
        "Port Health officers may take samples at random for laboratory testing.",
      ],
      steps: [
        "Make sure labels comply before shipping.",
        "Port Health inspects on arrival and can hold, sample or reject the food.",
      ],
      appliesTo: "All food",
    },
    {
      id: "sad-500",
      name: "SAD 500 Goods Declaration (South Africa side)",
      short:
        "South Africa's customs declaration. The importer must first be registered with SARS and get an 8-digit customs client number.",
      whoIssues: "South African Revenue Service (SARS), Customs",
      officialUrl: "https://www.sars.gov.za/customs-and-excise/goods-declaration/",
      officialLabel: "sars.gov.za",
      officialNote: "No direct eFiling URL could be confirmed — start at sars.gov.za.",
      requirements: [
        "Importer registered with SARS (8-digit customs client number).",
        "Every importer must lodge a Goods Declaration before the goods are imported.",
        "Supporting documents are not sent at lodgement — SARS may ask for them afterwards (invoice, packing list, transport document, permits, certificate of origin).",
        "Origin must be proved when a lower (preferential) duty rate is claimed.",
      ],
      steps: [
        "Register as an importer with SARS through eFiling and get your customs client number.",
        "Appoint a registered clearing agent if you do not file yourself.",
        "Give the agent the invoice, packing list, transport document, permits and certificate of origin.",
        "The agent lodges the SAD 500 declaration before the goods arrive.",
        "SARS replies with a CUSRES message and a Movement Reference Number if accepted.",
        "If SARS asks for supporting documents, send them within one working day.",
      ],
    },
  ],

  "gh-ng": [
    {
      id: "gepa-registration",
      name: "GEPA Exporter Registration Certificate",
      short:
        "Your registration as an exporter in Ghana. You must have it before your first shipment.",
      whoIssues: "Ghana Export Promotion Authority (GEPA)",
      officialUrl: "https://www.gepaghana.org/getting-started/register-as-an-exporter/",
      officialLabel: "gepaghana.org",
      requirements: [
        "Business registered with the Registrar-General's Department.",
        "Certificate of Incorporation and documents stating the company's purposes.",
        "TIN from GRA.",
      ],
      steps: [
        "Register the business with the Registrar-General's Department.",
        "Register as an exporting company with GEPA: pick up the GEPA Registration Form and submit it with photocopies of your business certificates.",
        "Contact the right Permit-Issuing Agencies where needed, for inspection of your premises.",
        "GEPA completes the registration and issues your certificate (a copy goes to GRA).",
      ],
      costTime: "A day or two with the right documents · renewable yearly · online portal “will soon be available”",
    },
    {
      id: "pprsd-phyto",
      name: "Phytosanitary Certificate (plant goods)",
      short:
        "Proof from Ghana's plant-health office that your plants or plant goods are free of pests and meet Nigeria's plant rules. One certificate covers one shipment.",
      whoIssues: "Plant Protection and Regulatory Services Directorate (PPRSD), Ministry of Food and Agriculture, Ghana",
      officialUrl: "https://mofa.gov.gh/site/directorates/24-technical-directorates",
      officialLabel: "mofa.gov.gh",
      officialNote:
        "No PPRSD online application page could be confirmed. Apply at the nearest regional agricultural office, the nearest official entry point, or PPRSD headquarters.",
      requirements: [
        "All exporters of plants and plant products must be registered with PPRSD, renewed every year.",
        "The consignment must be inspected by a PPRSD officer and found free of regulated pests.",
        "Goods processed so far they cannot carry quarantine pests do not need a phytosanitary certificate.",
      ],
      steps: [
        "Register as a plant exporter with PPRSD (renew every year).",
        "Apply for the certificate, giving exporter and importer names, commodity and quantity, destination, port of exit and means of transport.",
        "Present the consignment for inspection.",
        "Receive the certificate once it passes. It travels with the goods.",
      ],
      appliesTo: "Plant goods only",
    },
    {
      id: "fda-ghana-export",
      name: "FDA Ghana export permit (prepackaged food)",
      short:
        "The electronic permit (eMDA) for prepackaged food leaving Ghana. You need one for every consignment, and the product must be registered with FDA first.",
      whoIssues: "Food and Drugs Authority (FDA Ghana)",
      officialUrl:
        "https://fdaghana.gov.gh/wp-content/uploads/2025/07/Guideline-On-Processing-Of-Export-Permit-And-Clearance-Of-Prepackaged-Foods.pdf",
      officialLabel: "FDA export permit guideline (PDF)",
      requirements: [
        "Only businesses registered with the Registrar-General's Department may export prepackaged foods.",
        "The food must first be registered with FDA (Public Health Act 851, section 97).",
        "Application letter to the Chief Executive, FDA, with batch numbers, quantities per batch, pack sizes and total quantity.",
        "On the eMDA portal: full product name and brand, FDA product registration number, authorised person's name and contact, HS code, unit of quantity, full addresses of exporter and importer, and “For Export” in the purpose column.",
      ],
      steps: [
        "Register the business with the Registrar-General's Department.",
        "Register the food product with FDA.",
        "Write the application letter to the FDA Chief Executive.",
        "Apply for the eMDA electronic permit with the item details above.",
        "FDA inspects the consignment; the approved permit is used once at Customs at the exit port.",
      ],
      appliesTo: "Prepackaged food only",
    },
    {
      id: "gsa-export",
      name: "GSA Export Certificate (processed goods)",
      short:
        "Ghana Standards Authority's inspection certificate for manufactured and processed goods leaving Ghana.",
      whoIssues: "Ghana Standards Authority (GSA), Product Inspection Department",
      officialUrl: "https://gsa.gov.gh/product-inspection/",
      officialLabel: "gsa.gov.gh",
      requirements: [
        "Register with the GSA Product Inspection Department and follow its documented procedures.",
        "Premises inspection; consignment inspection; sampling for laboratory analysis where needed.",
      ],
      steps: [
        "Register with the GSA Product Inspection Department.",
        "Pass the factory/premises inspection.",
        "Present the consignment for inspection, with sampling and lab analysis where needed.",
        "Receive the Export Certificate.",
      ],
      appliesTo: "Processed / manufactured goods",
    },
    {
      id: "export-consignment-cert",
      name: "Export Consignment Certificate (per shipment)",
      short:
        "A certificate for each shipment, issued after the Permit-Issuing Agency tests samples and inspects the consignment.",
      whoIssues: "Permit-Issuing Agency (via GEPA's export procedure)",
      officialUrl: "https://www.gepaghana.org/getting-started/export-procedures/",
      officialLabel: "gepaghana.org",
      requirements: [
        "Registered exporter with GEPA.",
        "Samples tested and consignment inspected by the Permit-Issuing Agency.",
      ],
      steps: [
        "After GEPA registration, the Permit-Issuing Agency arranges testing of samples and inspection of the consignment.",
        "The Agency issues the Export Consignment Certificate to cover that shipment.",
      ],
    },
    {
      id: "etls-ghana",
      name: "ECOWAS ETLS Certificate of Origin",
      short:
        "The origin paper for trade inside ECOWAS. It lets Ghanaian goods enter Nigeria free of customs duty. Fresh, unprocessed farm goods do NOT need it. Processed goods need enterprise and product approval first.",
      whoIssues: "Ghana National Chamber of Commerce and Industry (GNCCI), validated by Ghana Customs",
      officialUrl: "https://etls.ecowas.int/",
      officialLabel: "etls.ecowas.int",
      officialNote:
        "No GNCCI application page could be confirmed — confirm the current application route with GEPA or the Ministry of Trade.",
      requirements: [
        "Goods must originate in ECOWAS: wholly produced in a member state, or at least 60% of raw materials from ECOWAS, or at least 30% value added inside the community.",
        "Unprocessed agricultural and livestock products are covered without the enterprise/product approval step.",
        "Processed/industrial goods need enterprise and product approval first; one certificate covers one type of product and one destination country only.",
      ],
      steps: [
        "Register on the eMDA platform with your company details; you get a Unique Consignee Reference (UCR), valid 2 years.",
        "Apply for the certificate on the platform, giving company details, the community product, means of transport and exit point.",
        "Send the signed request to GNCCI, which verifies and validates it; it is sent electronically to Ghana Customs. The certificate carries a barcode.",
      ],
      note: "The AfCFTA certificate (GRA Customs) is a separate route. Validity is unresolved — 6 months or 12 months — confirm with GNCCI or the Ministry of Trade.",
    },
    {
      id: "ghana-export-decl",
      name: "Export declaration (ICUMS, Ghana side)",
      short:
        "Ghana's customs export declaration, filed electronically in ICUMS.",
      whoIssues: "Ghana Revenue Authority, Customs Division (ICUMS)",
      officialUrl: "https://gra.gov.gh/customs/export-procedures/",
      officialLabel: "gra.gov.gh",
      extraUrl: {
        label: "ICUMS portal — external.unipassghana.com",
        url: "https://external.unipassghana.com/",
      },
      requirements: [
        "Registered with the Registrar-General's Department; registered with GEPA with an exporter number; TIN from GRA or GhanaCard PIN.",
        "Traditional exports (cocoa beans, logs, electricity, fresh fish, fresh yams, unprocessed mineral ore) need Bank of Ghana Exchange Control Form A2 from your bank first.",
        "Attach all relevant documents — phytosanitary certificate, FDA permit, GSA permit, certificate of origin, and others.",
      ],
      steps: [
        "For traditional exports only: get Form A2 from your bank.",
        "Complete the Customs Declaration Form electronically and submit it to Customs through ICUMS, with all certificates and permits attached.",
        "When Customs validates it, present the goods at the exit port for inspection.",
        "If Customs is satisfied, the goods are released for export.",
      ],
    },
    {
      ...INVOICE_PACKING,
      note: "Attested invoice for the Ghana side.",
    },
    BILL_OF_LADING,
    {
      id: "naqs-import-permit",
      name: "NAQS Import Permit (Nigeria side)",
      short:
        "Nigeria's permit to bring plant or animal goods into Nigeria. Get it before shipping, plus the phytosanitary certificate from Ghana.",
      whoIssues: "Nigeria Agricultural Quarantine Service (NAQS)",
      officialUrl: "https://naqs.gov.ng/",
      officialLabel: "naqs.gov.ng",
      officialNote: "Apply through the National Single Window (nsw.gov.ng).",
      requirements: [
        "For farm, plant and animal products: NAQS Import Permit, plus phytosanitary or sanitary certificate from the exporting country.",
      ],
      steps: [
        "Apply for the NAQS Import Permit before shipping.",
        "Present the permit with the phytosanitary certificate on arrival.",
      ],
      appliesTo: "Plant and animal goods",
    },
    {
      id: "nafdac-import-reg",
      name: "NAFDAC product registration (Nigeria side)",
      short:
        "Registration of the food product with NAFDAC. No food may be imported into Nigeria unless it is registered — one registration per product.",
      whoIssues: "NAFDAC, Food Registration & Regulatory Affairs Directorate",
      officialUrl:
        "https://www.nafdac.gov.ng/wp-content/uploads/Files/Resources/Guidelines/FOOD_GUIDELINES/Guidelines-for-Registration-of-Imported-Food-Products-in-Nigeria.pdf",
      officialLabel: "NAFDAC import registration guideline (PDF)",
      extraUrl: { label: "Online form — napams.org", url: "https://www.napams.org" },
      requirements: [
        "Written application on company letterhead to the Director-General, NAFDAC.",
        "Online registration form bought and completed at napams.org — a separate form for each product.",
        "Notarised declaration; power of attorney from the manufacturer outside Nigeria, notarised in the country of manufacture, valid at least 5 years.",
        "Certificate of Manufacture and Free Sale from Ghana, authenticated by the Nigerian embassy/high commission there.",
        "Manufacturer's letter inviting NAFDAC to inspect the factory abroad; certificate of analysis; import permit for samples once documents are vetted.",
      ],
      steps: [
        "Apply in writing and complete the online form at napams.org.",
        "Submit the application, printed form and original documents at the NAFDAC Liaison Office in Isolo, Lagos, or any NAFDAC office.",
        "Documents are vetted; sample import permit issued; factory inspection and lab analysis follow.",
        "NAFDAC issues the registration certificate.",
      ],
      costTime: "Valid 5 years",
      appliesTo: "Food",
    },
    {
      id: "form-m",
      name: "e-Form M + PAAR + Single Goods Declaration (Nigeria side)",
      short:
        "Nigeria's import papers: Form M from your bank before shipping, the PAAR from Customs, and the Single Goods Declaration on B'Odogwu on arrival.",
      whoIssues: "Authorised Dealer Bank (Form M) + Nigeria Customs Service (PAAR, SGD)",
      officialUrl: "https://bodogwu.customs.gov.ng",
      officialLabel: "bodogwu.customs.gov.ng",
      requirements: [
        "Form M validated by the Central Bank through your bank and registered by Customs BEFORE the goods are shipped.",
        "PAAR reference number.",
        "For food: NAFDAC product registration certificate or import permit. For farm/plant/animal goods: NAQS Import Permit plus phytosanitary/sanitary certificate. For manufactured goods: SONCAP certificate where it applies.",
        "Bill of lading or airwaybill, commercial invoice, packing list.",
        "Importer must be a CAC-registered company with a TIN and an Authorised Dealer Bank.",
      ],
      steps: [
        "Register the company with CAC, get a TIN, and register on B'Odogwu (and the National Single Window for agency permits).",
        "Get the product permits first (NAFDAC, SONCAP, NAQS as they apply).",
        "Submit the e-Form M to your bank with proforma invoice, insurance certificate and regulatory certificates. Ship only after Customs registers the Form M.",
        "After shipment, send the final documents to the bank; Customs issues the PAAR.",
        "File the Single Goods Declaration on B'Odogwu, pay the assessed duty, VAT and levies, and clear the goods.",
      ],
      costTime: "PAAR ½ working day · import clearance 2 working days",
    },
    {
      id: "soncap",
      name: "SONCAP certificate (Nigeria side)",
      short:
        "Nigeria's pre-shipment conformity check for regulated goods. Food goes through NAFDAC, not SONCAP — this one is for non-food regulated goods.",
      whoIssues: "Standards Organisation of Nigeria (SON)",
      officialUrl: "https://son.gov.ng/helpie_faq/what-is-soncap/",
      officialLabel: "son.gov.ng",
      extraUrl: {
        label: "SONCAP portal — soncap.son.gov.ng",
        url: "https://soncap.son.gov.ng/certificateActivation/webform",
      },
      requirements: [
        "Product verified and tested in the country of supply by one of SON's approved firms.",
        "Product Certificate (PC1 unregistered, PC2 registered, PC3 licensed) first; then the SONCAP Certificate (SC) per shipment. Both are mandatory.",
        "From 27 March 2026: applications on the National Single Window (nsw.gov.ng).",
      ],
      steps: [
        "The exporter gets the product tested/inspected by an approved firm in Ghana and obtains a Product Certificate.",
        "For each shipment, the firm issues a Certificate of Conformity and SON issues the SONCAP Certificate to the importer.",
        "Activate the PC and SC on the National Single Window so they can be used for Form M, PAAR and clearance.",
      ],
      costTime: "PC1 $500 · PC2 $1,000 · PC3 $2,000 · new product $350 · amendment $100",
      appliesTo: "Non-food regulated goods only — food goes through NAFDAC",
    },
  ],

  "ke-ug": [
    {
      id: "kra-pin",
      name: "Business registration + KRA PIN",
      short:
        "The base for everything else in Kenya: a registered business and a KRA PIN.",
      whoIssues: "eCitizen (business registration) and Kenya Revenue Authority (PIN)",
      officialUrl: "https://www.kra.go.ke",
      officialLabel: "kra.go.ke",
      requirements: [
        "Register the company (eCitizen).",
        "Get a KRA PIN.",
      ],
      steps: [
        "Register the business on eCitizen.",
        "Get the KRA PIN certificate.",
      ],
    },
    {
      id: "kra-origin-reg",
      name: "KRA Rules of Origin exporter registration",
      short:
        "The registration that lets a Kenyan firm get preferential certificates of origin (EAC, COMESA, AfCFTA). KRA checks your goods, then gives you a reference number.",
      whoIssues: "Kenya Revenue Authority (KRA), Rules of Origin Section",
      officialUrl: "https://www.kra.go.ke",
      officialLabel: "kra.go.ke",
      officialNote:
        "Registration form seen in KRA search results (Rules-of-Origin-Exporter-Registration-Form.pdf) — the PDF itself was not opened.",
      requirements: [
        "Business registered in Kenya, with a business registration certificate.",
        "KRA PIN certificate.",
        "The right business licence for the goods, where one applies (for example a valid Horticultural Crops Directorate licence for fresh fruit and vegetables).",
        "Goods must meet the rules of origin for that product.",
      ],
      steps: [
        "Fill in the KRA Rules of Origin exporter registration form (from the KRA website or a Rules of Origin office in Nairobi, Mombasa, Nakuru, Eldoret or Kisumu).",
        "Attach the business registration certificate, KRA PIN certificate, and sector licence if one applies.",
        "KRA checks that the goods qualify.",
        "KRA gives the exporter a reference number.",
      ],
    },
    {
      id: "afa-hcd",
      name: "AFA–HCD export licence (fresh produce)",
      short:
        "The export licence for fresh fruit, vegetables, herbs and flowers leaving Kenya. Every consignment also needs an AFA export certificate.",
      whoIssues: "Agriculture and Food Authority (AFA), Horticultural Crops Directorate (HCD)",
      officialUrl: null,
      officialLabel: "",
      officialNote:
        "The AFA IMIS portal address could not be confirmed on an official page — confirm it with AFA–HCD before applying.",
      requirements: [
        "Certificate of incorporation/registration; county business permit; KRA tax compliance certificate.",
        "Packing-facility inspection report.",
        "Registered contract between producer and exporter (price, quantity, quality).",
        "Company stamp and authorised signatory; bank account; declaration of the source of the produce.",
      ],
      steps: [
        "Apply on the AFA IMIS portal.",
        "Pass the packing-facility inspection.",
        "Get the licence and the per-consignment export certificate.",
      ],
      costTime: "Runs 1 July–30 June, renewed yearly",
      appliesTo: "Fresh fruit and vegetables only",
    },
    {
      id: "kephis-phyto",
      name: "Phytosanitary Certificate (plant goods)",
      short:
        "Proof from Kenya's plant-health office that your plants or plant goods are free of pests and meet Uganda's plant rules. One certificate covers one shipment.",
      whoIssues: "Kenya Plant Health Inspectorate Service (KEPHIS)",
      officialUrl: "https://kephis.go.ke",
      officialLabel: "kephis.go.ke",
      officialNote:
        "Apply through the IEICS system. The IEICS web address could not be confirmed — start at kephis.go.ke.",
      extraUrl: { label: "KEPHIS FAQ — kephis.go.ke/faqs-0", url: "https://kephis.go.ke/faqs-0" },
      requirements: [
        "The goods must meet Uganda's plant-health rules.",
        "Uganda's MAAIF import permit, where Uganda asks for one.",
        "Commercial invoice, packing list, inspection report.",
      ],
      steps: [
        "Register on the KEPHIS IEICS system.",
        "Apply online for the Phytosanitary Certificate, giving Uganda's import permit details so any extra statements Uganda asked for are written on the certificate.",
        "A KEPHIS inspector checks the consignment; the certificate is issued when it passes.",
      ],
      costTime: "About 1–3 hours for fresh or dry produce, once requirements are met and payment is done",
      appliesTo: "Plant goods only",
    },
    {
      id: "eac-coo",
      name: "EAC Certificate of Origin",
      short:
        "The origin paper for trade inside the East African Community. Use this one, not the AfCFTA certificate — EAC-origin goods enter Uganda duty-free under the EAC Customs Union.",
      whoIssues: "Kenya Revenue Authority (KRA), Rules of Origin Section",
      officialUrl: "https://www.kra.go.ke",
      officialLabel: "kra.go.ke",
      officialNote:
        "No dedicated KRA EAC certificate page could be confirmed. The KEPROBA explainer below describes the certificate.",
      extraUrl: {
        label: "KEPROBA explainer — makeitkenya.go.ke",
        url: "https://makeitkenya.go.ke/about-keproba/news-room/latest-news/certificates-of-origin",
      },
      requirements: [
        "Registered with KRA Rules of Origin Section, with a unique registration number.",
        "Company PIN certificate, KRA payment authorisation slip, and a typed certificate of origin form.",
        "Goods must be from an EAC member state and meet EAC origin rules.",
      ],
      steps: [
        "Register with KRA Rules of Origin Section and get a registration number.",
        "Apply with the PIN certificate, payment slip and typed form.",
        "KRA checks the goods meet EAC origin rules.",
        "KRA issues the certificate; it travels with the goods.",
      ],
      note: "Small loads of US$2,000 or less: use the free Simplified Certificate of Origin (SCOO) at the border instead — no clearing agent needed. EAC guide: yase.eac.int/news/trading-made-simple-your-guide-to-the-eac-simplified-trade-regime.",
    },
    {
      id: "kenya-export-decl",
      name: "Export Declaration Form (Kenya side)",
      short:
        "Kenya's export declaration, filed through the KenTrade Single Window and lodged by a licensed clearing agent.",
      whoIssues: "Kenya Revenue Authority (KRA), via KenTrade Single Window",
      officialUrl: "https://kentrade.go.ke/single-window-system",
      officialLabel: "kentrade.go.ke",
      officialNote:
        "A direct iCMS web address could not be confirmed — start at the KenTrade Single Window.",
      requirements: [
        "Registered business with a valid KRA PIN and county business permit.",
        "KenTrade Single Window account.",
        "A KRA-licensed clearing agent.",
        "Commercial invoice, packing list, buyer's contract, KRA PIN certificate, permits/certificates for the goods (KEPHIS phytosanitary certificate, certificate of origin).",
      ],
      steps: [
        "Register the business and get a KRA PIN.",
        "Create a KenTrade Single Window account.",
        "Get the product permits (KEPHIS, certificate of origin) through KenTrade.",
        "Give all papers to the licensed clearing agent.",
        "The agent lodges the export declaration in KRA iCMS and uploads the supporting papers.",
        "Customs checks the papers; KRA gives exit clearance.",
      ],
    },
    INVOICE_PACKING,
    BILL_OF_LADING,
    {
      id: "maaif-permit",
      name: "MAAIF Plant Import Permit, Form B (Uganda side)",
      short:
        "Uganda's permit to bring plants or plant goods into Uganda. Get it BEFORE shipping — importing without one is an offence, and the goods can be seized.",
      whoIssues:
        "Ministry of Agriculture, Animal Industry and Fisheries (MAAIF), Department of Crop Inspection and Certification",
      officialUrl: "https://www.agriculture.go.ug/online-certification/",
      officialLabel: "agriculture.go.ug",
      extraUrl: {
        label: "MAAIF certification portal — crop.agriculture.go.ug",
        url: "https://www.crop.agriculture.go.ug",
      },
      requirements: [
        "Every import of a plant, plant product or regulated article needs a permit before shipment.",
        "The application (Form A) must state: name of the plant/product, what it will be used for, consignee and consignor details, country of origin, quantity, and proof the fee was paid.",
        "Soil may not be imported at all. Seed or plants for planting may only enter through a Plant Quarantine Station.",
      ],
      steps: [
        "Apply in writing (Form A) to the Commissioner, Department of Crop Inspection and Certification — or through the MAAIF online portal — before shipping.",
        "Pay the fee and attach proof of payment.",
        "MAAIF checks the pest risk and issues the permit (Form B).",
        "Send a copy of the permit to your exporter in Kenya, so KEPHIS can add Uganda's statements to the phytosanitary certificate.",
        "On arrival, show the original permit and the phytosanitary certificate to the MAAIF inspector at the border.",
      ],
      costTime: "Decision within 10 working days (where a pest-risk check is already done) · fee amount not stated in the sources read",
      appliesTo: "Plant goods only",
    },
    {
      id: "unbs-clearance",
      name: "UNBS Import Clearance Certificate (Uganda side)",
      short:
        "Uganda's standards clearance for processed food. No PVoC certificate is needed — goods from an EAC Partner State are exempt from PVoC by law. If your product carries the KEBS mark, no destination inspection either.",
      whoIssues: "Uganda National Bureau of Standards (UNBS)",
      officialUrl:
        "https://www.unbs.go.ug//content.php?src=imports-inspection-and-clearance-scheme&content",
      officialLabel: "unbs.go.ug",
      extraUrl: { label: "UNBS ePortal — eportal.unbs.go.ug", url: "http://eportal.unbs.go.ug/" },
      requirements: [
        "Check whether your product carries a Kenya Bureau of Standards certification mark — keep the proof if it does.",
        "Apply for UNBS clearance on the UNBS ePortal, declaring in ASYCUDA World and uploading the customs papers.",
      ],
      steps: [
        "Check for the KEBS mark on your product.",
        "On arrival, the importer or clearing agent applies for UNBS clearance on the ePortal.",
        "UNBS issues the Import Clearance Certificate; with a valid Kenyan mark, no PVoC and no destination inspection apply.",
      ],
      appliesTo: "Processed food",
    },
    {
      id: "uganda-idf",
      name: "Import Declaration Form in ASYCUDA World (Uganda side)",
      short:
        "Uganda's import declaration, filed in ASYCUDA World by a licensed clearing agent. Tax is paid at the bank against a Payment Registration Number — never hand tax money to the agent.",
      whoIssues: "Uganda Revenue Authority (URA), Customs Department",
      officialUrl: "https://ura.go.ug/en/sycuda/",
      officialLabel: "ura.go.ug",
      extraUrl: {
        label: "Uganda Electronic Single Window — ura.go.ug/en/uesw",
        url: "https://ura.go.ug/en/uesw/",
      },
      requirements: [
        "URA Tax Identification Number (TIN).",
        "A licensed clearing agent appointed in the URA portal.",
        "Papers to attach (scanned, each under 500 KB): commercial invoice, packing list, bill of lading or waybill, Certificate of Origin, and any permits (for example the MAAIF import permit).",
        "Once the declaration is assessed, the agent cannot change it — only customs can. If payment is not made in time, the importer's TIN is suspended.",
      ],
      steps: [
        "Get a URA TIN and register on the URA portal.",
        "Appoint a licensed clearing agent in the portal; the agent accepts the appointment.",
        "Give the agent the invoice, packing list, transport document, Certificate of Origin and permits.",
        "The agent captures and validates the declaration in ASYCUDA World.",
        "URA assesses the tax; you pay at the bank against the PRN.",
        "Goods are released after any checks or scanning.",
      ],
      note: "Duty is zero for Kenyan-origin goods with an EAC Certificate of Origin.",
    },
  ],
};

/** The verified papers for one corridor, in order. Falls back to Nigeria → Ghana. */
export function documentsForCorridor(corridorId: string): CorridorDocumentDetail[] {
  return CORRIDOR_DOCUMENTS[corridorId] ?? CORRIDOR_DOCUMENTS["ng-gh"];
}

/** How many verified official links the data carries (for the site's own honesty line). */
export function countOfficialLinks(): number {
  const seen = new Set<string>();
  for (const docs of Object.values(CORRIDOR_DOCUMENTS)) {
    for (const doc of docs) {
      if (doc.officialUrl) seen.add(doc.officialUrl);
      if (doc.extraUrl) seen.add(doc.extraUrl.url);
    }
  }
  return seen.size;
}

