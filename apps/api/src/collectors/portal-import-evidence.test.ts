import assert from "node:assert/strict";
import test from "node:test";
import { resolveJsonLdOffer } from "./json-ld-offer";
import { parsePortalSalePrice } from "./portal-sale-price";
import { parsePortalFloorAndTotal } from "../services/listings/portal-building-facts";
import { reconcileImportedSalePrice } from "../services/listings/purchase-costs";

test("resolves only the referenced commercial offer", () => {
  const document = {
    "@graph": [
      { "@id": "#parking", "@type": "Offer", price: 50000 },
      { "@id": "#main", "@type": "Offer", price: 2000000 },
    ],
  };
  assert.equal(resolveJsonLdOffer({ "@id": "#main" }, document)?.price, 2000000);
  assert.equal(resolveJsonLdOffer({ "@id": "#missing" }, document)?.price, undefined);
  assert.equal(resolveJsonLdOffer(document["@graph"], document), null);
});

test("separates negative floors and ground floor from the building total", () => {
  assert.deepEqual(parsePortalFloorAndTotal("-1 / 8"), { floor: -1, totalFloors: 8 });
  assert.deepEqual(parsePortalFloorAndTotal("parter z 4"), { floor: 0, totalFloors: 4 });
  assert.deepEqual(parsePortalFloorAndTotal("wieża 4"), { floor: null, totalFloors: null });
});

test("reads three-digit groups in sale amounts without accepting a price per square metre", () => {
  assert.equal(parsePortalSalePrice("105 000 zł"), 105000);
  assert.equal(parsePortalSalePrice("105.000,50 PLN"), 105000.5);
  assert.equal(parsePortalSalePrice("105 000 zł/m²"), undefined);
});

test("uses a separate explicit apartment quote if the imported price is a stated extra", () => {
  const details =
    "Apartament: 2 000 000 zł. Komórka lokatorska: 30 000 zł. " +
    "Możliwość zakupu miejsca postojowego w garażu podziemnym za 50 000 zł.";
  assert.equal(reconcileImportedSalePrice(50000, details), 2000000);
  assert.equal(reconcileImportedSalePrice(30000, details), 2000000);
  assert.equal(reconcileImportedSalePrice(45000, details), 45000);
  assert.equal(reconcileImportedSalePrice(1950000, details), 1950000);
});
