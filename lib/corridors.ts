// Seeded rules pack for food and farm goods, across all five corridors.
// Plain words only. These are the common documents and codes for food
// and farm goods. A licensed broker always makes the final call.

export interface HsCodeEntry {
  code: string;
  description: string;
}

export const AGRO_HS_CODES: HsCodeEntry[] = [
  { code: "0305", description: "Fish, dried, salted or smoked" },
  { code: "0409", description: "Natural honey" },
  { code: "0701", description: "Potatoes, fresh or chilled" },
  { code: "0702", description: "Tomatoes, fresh or chilled" },
  { code: "0703", description: "Onions, shallots and garlic" },
  { code: "0708", description: "Beans and other legumes, fresh or chilled" },
  { code: "0713", description: "Dried beans, peas and lentils" },
  { code: "0801", description: "Coconuts and cashew nuts" },
  { code: "0802", description: "Other nuts, such as kola nuts" },
  { code: "0803", description: "Bananas and plantains" },
  { code: "0804", description: "Dates, figs and pineapples" },
  { code: "0805", description: "Oranges, lemons and other citrus" },
  { code: "0807", description: "Melons and pawpaws" },
  { code: "0901", description: "Coffee" },
  { code: "0902", description: "Tea" },
  { code: "0904", description: "Pepper and dried chillies" },
  { code: "0905", description: "Vanilla" },
  { code: "0907", description: "Cloves" },
  { code: "0910", description: "Ginger, turmeric and other spices" },
  { code: "1001", description: "Wheat" },
  { code: "1005", description: "Maize (corn)" },
  { code: "1006", description: "Rice" },
  { code: "1007", description: "Grain sorghum" },
  { code: "1008", description: "Millet and other cereals" },
  { code: "1201", description: "Soya beans" },
  { code: "1202", description: "Groundnuts (peanuts)" },
  { code: "1206", description: "Sunflower seeds" },
  { code: "1207", description: "Other oil seeds, such as sesame" },
  { code: "1211", description: "Plants for medicine and perfume, such as hibiscus" },
  { code: "1511", description: "Palm oil" },
  { code: "1515", description: "Other vegetable oils, such as shea butter" },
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
  /** "live" = you can check it today. "soon" = not open yet. */
  status: "live" | "soon";
  goodsFocus: string;
  /** 4-digit HS codes from AGRO_HS_CODES that are common on this corridor. */
  commonGoods: string[];
  requiredDocuments: string[];
  originRulePlain: string;
}

const ALL_AGRO_CODES: string[] = AGRO_HS_CODES.map((entry) => entry.code);

function corridorDocuments(origin: string, destination: string): string[] {
  return [
    "Commercial invoice",
    "Packing list",
    "AfCFTA certificate of origin",
    "Phytosanitary certificate (for plant goods)",
    "Bill of lading or airwaybill",
    `${origin} export declaration form`,
    `${destination} import declaration form`,
  ];
}

function originRule(origin: string, adjective: string): string {
  return (
    "Under AfCFTA, farm goods grown or harvested in " +
    origin +
    " count as " +
    adjective +
    " goods. Processed goods must meet the rule for that product. " +
    "Your broker checks the exact rule for your goods before filing."
  );
}

export const NIGERIA_GHANA: Corridor = {
  id: "ng-gh",
  origin: "Nigeria",
  destination: "Ghana",
  status: "live",
  goodsFocus: "Food and farm goods first",
  commonGoods: ALL_AGRO_CODES,
  requiredDocuments: corridorDocuments("Nigeria", "Ghana"),
  originRulePlain: originRule("Nigeria", "Nigerian"),
};

export const NIGERIA_KENYA: Corridor = {
  id: "ng-ke",
  origin: "Nigeria",
  destination: "Kenya",
  status: "live",
  goodsFocus: "Food and farm goods first",
  commonGoods: [
    "1801", // Cocoa beans
    "1511", // Palm oil
    "1202", // Groundnuts (peanuts)
    "1207", // Other oil seeds, such as sesame
    "0713", // Dried beans, peas and lentils
    "0904", // Pepper and dried chillies
    "1005", // Maize (corn)
    "1006", // Rice
    "1701", // Cane or beet sugar
    "0901", // Coffee
    "0910", // Ginger, turmeric and other spices
    "1007", // Grain sorghum
    "1008", // Millet and other cereals
    "1515", // Other vegetable oils, such as shea butter
  ],
  requiredDocuments: corridorDocuments("Nigeria", "Kenya"),
  originRulePlain: originRule("Nigeria", "Nigerian"),
};

export const NIGERIA_SOUTH_AFRICA: Corridor = {
  id: "ng-za",
  origin: "Nigeria",
  destination: "South Africa",
  status: "live",
  goodsFocus: "Food and farm goods first",
  commonGoods: [
    "1801", // Cocoa beans
    "1511", // Palm oil
    "1202", // Groundnuts (peanuts)
    "1207", // Other oil seeds, such as sesame
    "0713", // Dried beans, peas and lentils
    "0904", // Pepper and dried chillies
    "1005", // Maize (corn)
    "0901", // Coffee
    "0902", // Tea
    "1701", // Cane or beet sugar
    "0910", // Ginger, turmeric and other spices
    "1007", // Grain sorghum
    "1008", // Millet and other cereals
    "1211", // Plants for medicine and perfume, such as hibiscus
  ],
  requiredDocuments: corridorDocuments("Nigeria", "South Africa"),
  originRulePlain: originRule("Nigeria", "Nigerian"),
};

export const GHANA_NIGERIA: Corridor = {
  id: "gh-ng",
  origin: "Ghana",
  destination: "Nigeria",
  status: "live",
  goodsFocus: "Food and farm goods first",
  commonGoods: [
    "1801", // Cocoa beans
    "0803", // Bananas and plantains
    "0804", // Dates, figs and pineapples
    "0805", // Oranges, lemons and other citrus
    "1005", // Maize (corn)
    "1006", // Rice
    "1511", // Palm oil
    "1701", // Cane or beet sugar
    "1202", // Groundnuts (peanuts)
    "0901", // Coffee
    "0702", // Tomatoes, fresh or chilled
    "0703", // Onions, shallots and garlic
    "0807", // Melons and pawpaws
    "0802", // Other nuts, such as kola nuts
    "1515", // Other vegetable oils, such as shea butter
  ],
  requiredDocuments: corridorDocuments("Ghana", "Nigeria"),
  originRulePlain: originRule("Ghana", "Ghanaian"),
};

export const KENYA_UGANDA: Corridor = {
  id: "ke-ug",
  origin: "Kenya",
  destination: "Uganda",
  status: "live",
  goodsFocus: "Food and farm goods first",
  commonGoods: [
    "0902", // Tea
    "0901", // Coffee
    "1005", // Maize (corn)
    "0708", // Beans and other legumes, fresh or chilled
    "0713", // Dried beans, peas and lentils
    "0701", // Potatoes, fresh or chilled
    "1701", // Cane or beet sugar
    "1006", // Rice
    "0803", // Bananas and plantains
    "0805", // Oranges, lemons and other citrus
    "0305", // Fish, dried, salted or smoked
    "0409", // Natural honey
    "1007", // Grain sorghum
    "1008", // Millet and other cereals
    "1206", // Sunflower seeds
  ],
  requiredDocuments: corridorDocuments("Kenya", "Uganda"),
  originRulePlain: originRule("Kenya", "Kenyan"),
};

export const CORRIDORS: Corridor[] = [
  NIGERIA_GHANA,
  NIGERIA_KENYA,
  NIGERIA_SOUTH_AFRICA,
  GHANA_NIGERIA,
  KENYA_UGANDA,
];

export function corridorLabel(corridor: Corridor): string {
  return `${corridor.origin} → ${corridor.destination}`;
}

export function findCorridor(id: string): Corridor {
  return CORRIDORS.find((c) => c.id === id) ?? NIGERIA_GHANA;
}

export function isKnownCorridor(id: string): boolean {
  return CORRIDORS.some((c) => c.id === id);
}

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
