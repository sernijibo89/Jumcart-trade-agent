import { describe, expect, it } from "vitest";
import {
  runDeterministicChecks,
  summarise,
  type ShipmentInput,
} from "@/lib/checks";
import {
  GHANA_NIGERIA,
  KENYA_UGANDA,
  NIGERIA_GHANA,
  NIGERIA_KENYA,
  findCorridor,
  findHsCode,
  isAgroChapter,
} from "@/lib/corridors";
import { productsForCorridor } from "@/lib/products";
import { missingFields, nameMatch, valueMath } from "@/lib/form-helper";

const CLEAN_INPUT: ShipmentInput = {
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

describe("runDeterministicChecks & summarise", () => {
  it("passes core checks on a clean Nigeria->Ghana shipment (with documents checklist flag)", () => {
    const findings = runDeterministicChecks(CLEAN_INPUT, NIGERIA_GHANA);
    const s = summarise(findings);
    expect(s.fixCount).toBe(0);
    expect(s.passCount).toBeGreaterThanOrEqual(5);
    expect(findings.find((f) => f.check === "HS code")?.result).toBe("pass");
    expect(findings.find((f) => f.check === "Names match on both documents")?.result).toBe("pass");
    expect(findings.find((f) => f.check === "Value and quantity add up")?.result).toBe("pass");
    expect(s.verdict).toBe("Check with your broker — a few things need a human look.");
  });

  it("flags missing required fields as fix", () => {
    const findings = runDeterministicChecks(
      { ...CLEAN_INPUT, exporterName: "", declaredValue: "" },
      NIGERIA_GHANA,
    );
    const missing = findings.find((f) => f.check === "All key fields filled in");
    expect(missing?.result).toBe("fix");
    expect(missing?.explanation).toContain("Exporter name");
    expect(missing?.explanation).toContain("Declared value");
    expect(summarise(findings).verdict).toBe("Fix first — do not file this pack yet.");
  });

  it("handles HS code lengths: empty=fix, 4-digit known=flag, 3-digit=fix, 6-digit non-agro=flag", () => {
    const emptyHs = runDeterministicChecks({ ...CLEAN_INPUT, hsCode: "" }, NIGERIA_GHANA);
    expect(emptyHs.find((f) => f.check === "HS code")?.result).toBe("fix");

    const heading4 = runDeterministicChecks({ ...CLEAN_INPUT, hsCode: "1202" }, NIGERIA_GHANA);
    expect(heading4.find((f) => f.check === "HS code")?.result).toBe("flag");

    const short3 = runDeterministicChecks({ ...CLEAN_INPUT, hsCode: "120" }, NIGERIA_GHANA);
    expect(short3.find((f) => f.check === "HS code")?.result).toBe("fix");

    const nonAgro = runDeterministicChecks({ ...CLEAN_INPUT, hsCode: "850110" }, NIGERIA_GHANA);
    expect(nonAgro.find((f) => f.check === "HS code")?.result).toBe("flag");
  });

  it("evaluates ECOWAS ETLS, EAC, AfCFTA, and non-member origin rules", () => {
    const etls = runDeterministicChecks(CLEAN_INPUT, GHANA_NIGERIA);
    expect(etls.find((f) => f.check === "ECOWAS ETLS rules of origin")?.result).toBe("pass");

    const eac = runDeterministicChecks(
      { ...CLEAN_INPUT, originCountry: "Kenya", destinationCountry: "Uganda", hsCode: "090111" },
      KENYA_UGANDA,
    );
    expect(eac.find((f) => f.check === "EAC rules of origin")?.result).toBe("pass");

    const afcfta = runDeterministicChecks(
      { ...CLEAN_INPUT, originCountry: "Nigeria", destinationCountry: "Kenya" },
      NIGERIA_KENYA,
    );
    expect(afcfta.find((f) => f.check === "AfCFTA rules of origin")?.result).toBe("pass");

    const outside = runDeterministicChecks(
      { ...CLEAN_INPUT, destinationCountry: "Brazil" },
      NIGERIA_GHANA,
    );
    expect(outside.find((f) => f.check === "ECOWAS ETLS rules of origin")?.result).toBe("flag");
  });

  it("detects exporter name mismatch with one-tap suggestion and missing packing-list name", () => {
    const mismatch = runDeterministicChecks(
      { ...CLEAN_INPUT, packingExporterName: "Green Harvest Trading Co" },
      NIGERIA_GHANA,
    );
    const finding = mismatch.find((f) => f.check === "Names match on both documents");
    expect(finding?.result).toBe("fix");
    expect(finding?.suggestion).toEqual({
      field: "packingExporterName",
      value: "Green Harvest Agro Ltd",
      label: '"Green Harvest Agro Ltd" as the packing-list name',
    });

    const noPackingName = runDeterministicChecks(
      { ...CLEAN_INPUT, packingExporterName: "" },
      NIGERIA_GHANA,
    );
    expect(noPackingName.find((f) => f.check === "Names match on both documents")?.result).toBe("flag");
  });

  it("checks value and quantity math within 2% tolerance and flags mismatches", () => {
    const within2Pct = runDeterministicChecks(
      { ...CLEAN_INPUT, declaredValue: "12600" },
      NIGERIA_GHANA,
    );
    expect(within2Pct.find((f) => f.check === "Value and quantity add up")?.result).toBe("pass");

    const mismatch = runDeterministicChecks(
      { ...CLEAN_INPUT, unitPrice: "0.80" },
      NIGERIA_GHANA,
    );
    const f = mismatch.find((f) => f.check === "Value and quantity add up");
    expect(f?.result).toBe("flag");
    expect(f?.suggestion?.value).toBe("20000");

    const zeroValue = runDeterministicChecks(
      { ...CLEAN_INPUT, declaredValue: "0" },
      NIGERIA_GHANA,
    );
    expect(zeroValue.find((f) => f.check === "Value and quantity add up")?.result).toBe("fix");
  });
});

describe("corridors, products & form-helper", () => {
  it("resolves corridors, agro chapters, HS headings, and corridor products", () => {
    expect(findCorridor("ng-gh").id).toBe("ng-gh");
    expect(findCorridor("unknown").id).toBe("ng-gh");
    expect(isAgroChapter("120242")).toBe(true);
    expect(isAgroChapter("850110")).toBe(false);
    expect(findHsCode("120242")?.code).toBe("1202");
    expect(productsForCorridor("ng-gh").length).toBeGreaterThan(10);
  });

  it("computes missingFields, valueMath, and nameMatch accurately", () => {
    const formInput = { ...CLEAN_INPUT, corridor: "ng-gh" };
    expect(missingFields(formInput)).toEqual([]);
    expect(valueMath(formInput)?.matches).toBe(true);
    expect(nameMatch(formInput)).toEqual({ state: "match" });
    expect(
      nameMatch({ ...formInput, packingExporterName: "Other Co" }),
    ).toEqual({
      state: "mismatch",
      invoice: "Green Harvest Agro Ltd",
      packing: "Other Co",
    });
    expect(nameMatch({ ...formInput, packingExporterName: "" })).toEqual({
      state: "incomplete",
    });
  });
});
