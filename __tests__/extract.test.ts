import { describe, expect, it } from "vitest";
import { extractShipmentFields } from "@/lib/extract";

describe("extractShipmentFields (OCR parser)", () => {
  it("extracts invoice and shipment fields from realistic OCR text", () => {
    const ocrText = [
      "COMMERCIAL INVOICE",
      "Invoice No: INV-2026-014",
      "Exporter: Green Harvest Agro Ltd, 14 Broad Street, Lagos",
      "Consignee: Accra Foods Ltd",
      "Goods: Dried groundnuts",
      "HS Code: 120242",
      "Quantity: 25,000 kg",
      "Unit Price: USD 0.50",
      "Grand Total: USD 12,500.00",
    ].join("\n");

    const res = extractShipmentFields(ocrText);
    expect(res.fields.invoiceNumber).toBe("INV-2026-014");
    expect(res.fields.exporterName).toBe("Green Harvest Agro Ltd");
    expect(res.fields.importerName).toBe("Accra Foods Ltd");
    expect(res.fields.hsCode).toBe("120242");
    expect(res.fields.declaredValue).toBe("12500.00");
    expect(res.fields.currency).toBe("USD");
    expect(res.fields.quantity).toBe("25000");
    expect(res.fields.unit).toBe("kg");
    expect(res.fields.unitPrice).toBe("0.50");
  });

  it("extracts packing list reference and packingExporterName when text is a packing list", () => {
    const ocrText = [
      "PACKING LIST",
      "Packing List No: PL-2026-099",
      "Shipper: Cocoa Export Co",
      "Net Weight: 10 tonnes",
    ].join("\n");

    const res = extractShipmentFields(ocrText);
    expect(res.fields.packingListRef).toBe("PL-2026-099");
    expect(res.fields.exporterName).toBe("Cocoa Export Co");
    expect(res.fields.packingExporterName).toBe("Cocoa Export Co");
    expect(res.fields.quantity).toBe("10");
    expect(res.fields.unit).toBe("tonnes");
  });

  it("rejects phone numbers, addresses, and unknown non-agro HS codes", () => {
    const ocrText = [
      "Exporter: +234 800 123 4567",
      "Importer: 12 Market Road",
      "HS Code: 999999",
    ].join("\n");

    const res = extractShipmentFields(ocrText);
    expect(res.fields.exporterName).toBeUndefined();
    expect(res.fields.importerName).toBeUndefined();
    expect(res.fields.hsCode).toBeUndefined();
  });

  it("extracts name on the next line when label line has no value after colon", () => {
    const ocrText = [
      "Importer:",
      "Accra Foods Ltd",
      "HS Code: 120242",
    ].join("\n");

    const res = extractShipmentFields(ocrText);
    expect(res.fields.importerName).toBe("Accra Foods Ltd");
    expect(res.fields.hsCode).toBe("120242");
  });

  it("returns empty fields and full missing list on blank OCR text", () => {
    const res = extractShipmentFields("   \n  ");
    expect(res.fields).toEqual({});
    expect(res.found).toEqual([]);
    expect(res.missing.length).toBeGreaterThan(5);
  });
});
