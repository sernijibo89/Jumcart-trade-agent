// Seeded rules pack for food and farm goods, across all five corridors.
// Plain words only. These are the common documents and codes for food
// and farm goods. A licensed broker always makes the final call.

import { corridorHsCodes } from "./products";
import { documentsForCorridor } from "./corridor-documents";

export interface HsCodeEntry {
  code: string;
  description: string;
}

export const AGRO_HS_CODES: HsCodeEntry[] = [
  { code: "0210", description: "Meat, salted, dried or smoked" },
  { code: "0302", description: "Fish, fresh or chilled" },
  { code: "0303", description: "Fish, frozen" },
  { code: "0304", description: "Fish fillets and other fish meat" },
  { code: "0305", description: "Fish, dried, salted or smoked" },
  { code: "0306", description: "Crustaceans, such as prawns and shrimps" },
  { code: "0307", description: "Molluscs, such as periwinkles and oysters" },
  { code: "0401", description: "Milk and cream" },
  { code: "0409", description: "Natural honey" },
  { code: "0701", description: "Potatoes, fresh or chilled" },
  { code: "0702", description: "Tomatoes, fresh or chilled" },
  { code: "0703", description: "Onions, shallots and garlic" },
  { code: "0704", description: "Cabbages, cauliflower, kale and similar" },
  { code: "0706", description: "Carrots, turnips and similar roots" },
  { code: "0707", description: "Cucumbers and gherkins" },
  { code: "0708", description: "Beans and other legumes, fresh or chilled" },
  { code: "0709", description: "Other vegetables, fresh or chilled" },
  { code: "0710", description: "Vegetables, frozen" },
  { code: "0712", description: "Dried vegetables" },
  { code: "0713", description: "Dried beans, peas and lentils" },
  { code: "0714", description: "Manioc, yams, sweet potatoes and similar roots" },
  { code: "0801", description: "Coconuts and cashew nuts" },
  { code: "0802", description: "Other nuts, such as kola nuts" },
  { code: "0803", description: "Bananas and plantains" },
  { code: "0804", description: "Dates, figs and pineapples" },
  { code: "0805", description: "Oranges, lemons and other citrus" },
  { code: "0806", description: "Grapes, fresh or dried" },
  { code: "0807", description: "Melons and pawpaws" },
  { code: "0808", description: "Apples, pears and quinces" },
  { code: "0809", description: "Apricots, cherries, peaches and plums" },
  { code: "0810", description: "Other fruit, fresh" },
  { code: "0811", description: "Fruit and nuts, frozen" },
  { code: "0814", description: "Peel of citrus fruit or melons" },
  { code: "0901", description: "Coffee" },
  { code: "0902", description: "Tea" },
  { code: "0904", description: "Pepper and dried chillies" },
  { code: "0905", description: "Vanilla" },
  { code: "0906", description: "Cinnamon and cinnamon-tree flowers" },
  { code: "0907", description: "Cloves" },
  { code: "0908", description: "Nutmeg, mace and cardamoms" },
  { code: "0909", description: "Seeds of anise, fennel, coriander, cumin or caraway" },
  { code: "0910", description: "Ginger, turmeric and other spices" },
  { code: "1001", description: "Wheat" },
  { code: "1002", description: "Rye" },
  { code: "1003", description: "Barley" },
  { code: "1004", description: "Oats" },
  { code: "1005", description: "Maize (corn)" },
  { code: "1006", description: "Rice" },
  { code: "1007", description: "Grain sorghum" },
  { code: "1008", description: "Millet and other cereals" },
  { code: "1101", description: "Wheat flour" },
  { code: "1102", description: "Cereal flours other than wheat" },
  { code: "1103", description: "Cereal groats, meal and pellets" },
  { code: "1104", description: "Cereal grains otherwise worked" },
  { code: "1105", description: "Flour, meal and powder of potatoes" },
  { code: "1106", description: "Flour, meal and powder of dried legumes, sago and roots" },
  { code: "1107", description: "Malt" },
  { code: "1108", description: "Starches and inulin" },
  { code: "1109", description: "Wheat gluten" },
  { code: "1201", description: "Soya beans" },
  { code: "1202", description: "Groundnuts (peanuts)" },
  { code: "1203", description: "Copra" },
  { code: "1204", description: "Linseed" },
  { code: "1205", description: "Rape or colza seeds" },
  { code: "1206", description: "Sunflower seeds" },
  { code: "1207", description: "Other oil seeds, such as sesame" },
  { code: "1208", description: "Flours and meals of oil seeds" },
  { code: "1209", description: "Seeds, fruits and spores, for sowing" },
  { code: "1211", description: "Plants for medicine and perfume, such as hibiscus" },
  { code: "1301", description: "Lac and natural gums, such as gum arabic" },
  { code: "1302", description: "Vegetable saps and extracts, such as agar and pectin" },
  { code: "1507", description: "Soya-bean oil" },
  { code: "1508", description: "Ground-nut oil" },
  { code: "1509", description: "Olive oil" },
  { code: "1510", description: "Other oils obtained from olives" },
  { code: "1511", description: "Palm oil" },
  { code: "1512", description: "Sunflower-seed, safflower or cotton-seed oil" },
  { code: "1513", description: "Coconut, palm kernel or babassu oil" },
  { code: "1514", description: "Rape, colza or mustard oil" },
  { code: "1515", description: "Other vegetable oils, such as shea butter" },
  { code: "1516", description: "Animal and vegetable fats, hydrogenated" },
  { code: "1517", description: "Margarine" },
  { code: "1604", description: "Prepared or preserved fish" },
  { code: "1605", description: "Crustaceans and molluscs, prepared or preserved" },
  { code: "1701", description: "Cane or beet sugar" },
  { code: "1702", description: "Other sugars" },
  { code: "1703", description: "Molasses" },
  { code: "1704", description: "Sugar confectionery" },
  { code: "1801", description: "Cocoa beans, whole or broken" },
  { code: "1904", description: "Prepared foods from cereals" },
  { code: "1905", description: "Bread, cakes, biscuits and other bakers' wares" },
  { code: "2007", description: "Jams, fruit jellies and marmalades" },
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
  /** Which trade deal decides origin on this route: ECOWAS ETLS,
   *  AfCFTA, or the EAC. Checked 29 Nov 2026. */
  originScheme: "etls" | "afcfta" | "eac";
  /** 4-digit HS codes from AGRO_HS_CODES that are common on this corridor.
   *  Derived from the product catalogue (lib/products.ts): the unique codes
   *  of the corridor's products. */
  commonGoods: string[];
  requiredDocuments: string[];
  originRulePlain: string;
}

/** Document names for a corridor, from the verified data in
 *  lib/corridor-documents.ts (checked 29 Nov 2026). The names there
 *  are the source of truth — this list only mirrors them. */
function corridorDocuments(id: string): string[] {
  return documentsForCorridor(id).map((d) => d.name);
}

function originRule(origin: string, adjective: string, scheme: "etls" | "afcfta" | "eac"): string {
  if (scheme === "etls") {
    return (
      "Under ECOWAS ETLS, farm goods grown or harvested in " +
      origin +
      " count as community goods. Fresh, unprocessed farm goods need no origin certificate — just a plant-health certificate. Processed goods need the ETLS certificate. " +
      "Your broker checks the exact rule for your goods before filing."
    );
  }
  if (scheme === "eac") {
    return (
      "Under the EAC, farm goods grown or harvested in " +
      origin +
      " count as EAC goods. Small loads of US$2,000 or less can use the free Simplified Certificate at the border. " +
      "Your broker checks the exact rule for your goods before filing."
    );
  }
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
  originScheme: "etls",
  commonGoods: corridorHsCodes("ng-gh"),
  requiredDocuments: corridorDocuments("ng-gh"),
  originRulePlain: originRule("Nigeria", "Nigerian", "etls"),
};

export const NIGERIA_KENYA: Corridor = {
  id: "ng-ke",
  origin: "Nigeria",
  destination: "Kenya",
  status: "live",
  goodsFocus: "Food and farm goods first",
  originScheme: "afcfta",
  commonGoods: corridorHsCodes("ng-ke"),
  requiredDocuments: corridorDocuments("ng-ke"),
  originRulePlain: originRule("Nigeria", "Nigerian", "afcfta"),
};

export const NIGERIA_SOUTH_AFRICA: Corridor = {
  id: "ng-za",
  origin: "Nigeria",
  destination: "South Africa",
  status: "live",
  goodsFocus: "Food and farm goods first",
  originScheme: "afcfta",
  commonGoods: corridorHsCodes("ng-za"),
  requiredDocuments: corridorDocuments("ng-za"),
  originRulePlain: originRule("Nigeria", "Nigerian", "afcfta"),
};

export const GHANA_NIGERIA: Corridor = {
  id: "gh-ng",
  origin: "Ghana",
  destination: "Nigeria",
  status: "live",
  goodsFocus: "Food and farm goods first",
  originScheme: "etls",
  commonGoods: corridorHsCodes("gh-ng"),
  requiredDocuments: corridorDocuments("gh-ng"),
  originRulePlain: originRule("Ghana", "Ghanaian", "etls"),
};

export const KENYA_UGANDA: Corridor = {
  id: "ke-ug",
  origin: "Kenya",
  destination: "Uganda",
  status: "live",
  goodsFocus: "Food and farm goods first",
  originScheme: "eac",
  commonGoods: corridorHsCodes("ke-ug"),
  requiredDocuments: corridorDocuments("ke-ug"),
  originRulePlain: originRule("Kenya", "Kenyan", "eac"),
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
