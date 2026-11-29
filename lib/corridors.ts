// Seeded rules pack for the first corridor: Nigeria -> Ghana.
// Plain words only. These are the common documents and codes for food
// and farm goods. A licensed broker always makes the final call.

export interface HsCodeEntry {
  code: string;
  description: string;
}

export const AGRO_HS_CODES: HsCodeEntry[] = [
  { code: "0701", description: "Potatoes, fresh or chilled" },
  { code: "0708", description: "Beans and other legumes, fresh or chilled" },
  { code: "0713", description: "Dried beans, peas and lentils" },
  { code: "0801", description: "Coconuts and cashew nuts" },
  { code: "0803", description: "Bananas and plantains" },
  { code: "0804", description: "Dates, figs and pineapples" },
  { code: "0805", description: "Oranges, lemons and other citrus" },
  { code: "0901", description: "Coffee" },
  { code: "0902", description: "Tea" },
  { code: "0904", description: "Pepper and dried chillies" },
  { code: "0907", description: "Cloves" },
  { code: "1001", description: "Wheat" },
  { code: "1005", description: "Maize (corn)" },
  { code: "1006", description: "Rice" },
  { code: "1201", description: "Soya beans" },
  { code: "1202", description: "Groundnuts (peanuts)" },
  { code: "1207", description: "Other oil seeds, such as sesame" },
  { code: "1511", description: "Palm oil" },
  { code: "1701", description: "Cane or beet sugar" },
  { code: "1801", description: "Cocoa beans, whole or broken" },
];

// African Continental Free Trade Area (AfCFTA) state parties.
// Both sides of a shipment must be on this list for AfCFTA trade terms.
export const AFCFTA_PARTIES: string[] = [
  "Algeria",
  "Angola",
  "Benin",
  "Botswana",
  "Burkina Faso",
  "Burundi",
  "Cameroon",
  "Cape Verde",
  "Central African Republic",
  "Chad",
  "Comoros",
  "Congo",
  "Côte d'Ivoire",
  "DR Congo",
  "Djibouti",
  "Egypt",
  "Equatorial Guinea",
  "Eritrea",
  "Eswatini",
  "Ethiopia",
  "Gabon",
  "Gambia",
  "Ghana",
  "Guinea",
  "Guinea-Bissau",
  "Kenya",
  "Lesotho",
  "Liberia",
  "Libya",
  "Madagascar",
  "Malawi",
  "Mali",
  "Mauritania",
  "Mauritius",
  "Morocco",
  "Mozambique",
  "Namibia",
  "Niger",
  "Nigeria",
  "Rwanda",
  "São Tomé and Príncipe",
  "Senegal",
  "Seychelles",
  "Sierra Leone",
  "Somalia",
  "South Africa",
  "South Sudan",
  "Sudan",
  "Tanzania",
  "Togo",
  "Tunisia",
  "Uganda",
  "Zambia",
  "Zimbabwe",
];

export interface Corridor {
  id: string;
  origin: string;
  destination: string;
  goodsFocus: string;
  requiredDocuments: string[];
  originRulePlain: string;
}

export const NIGERIA_GHANA: Corridor = {
  id: "ng-gh",
  origin: "Nigeria",
  destination: "Ghana",
  goodsFocus: "Food and farm goods first",
  requiredDocuments: [
    "Commercial invoice",
    "Packing list",
    "AfCFTA certificate of origin",
    "Phytosanitary certificate (for plant goods)",
    "Bill of lading or airwaybill",
    "Nigeria export declaration form",
    "Ghana import declaration form",
  ],
  originRulePlain:
    "Under AfCFTA, farm goods grown or harvested in Nigeria count as " +
    "Nigerian goods. Processed goods must meet the rule for that product. " +
    "Your broker checks the exact rule for your goods before filing.",
};

export const CORRIDORS: Corridor[] = [NIGERIA_GHANA];

export function findHsCode(code: string): HsCodeEntry | undefined {
  const clean = code.replace(/[^0-9]/g, "");
  return AGRO_HS_CODES.find((entry) => entry.code === clean.slice(0, 4));
}

/** First two digits of an HS code = the chapter. Chapters 01-24 are farm goods. */
export function isAgroChapter(code: string): boolean {
  const clean = code.replace(/[^0-9]/g, "");
  if (clean.length < 2) return false;
  const chapter = parseInt(clean.slice(0, 2), 10);
  return chapter >= 1 && chapter <= 24;
}
