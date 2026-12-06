import assert from "node:assert/strict";
import test from "node:test";
import { GratkaParser } from "../../collectors/gratka/gratka-parser";
import { OtodomParser } from "../../collectors/otodom/otodom-parser";
import {
  registerWarsawStreetNames,
  sanitizeStreetCandidate,
} from "../geography/address-normalization";
import { resolveCataloguedWarsawListingAddress } from "./listing-address-evidence";

registerWarsawStreetNames([
  "Begonii",
  { name: "Strumykowa", district: "Białołęka" },
  { name: "Korkowa", district: "Wawer" },
  "Światowida",
  "Starego Doktora",
  { name: "Aleje Jerozolimskie", district: "Ochota" },
  { name: "Przejazd", district: "Mokotów" },
  { name: "Bukowińska", district: "Mokotów" },
]);

test("ignores listing features in the street field and takes a catalogued street from the description", () => {
  for (const feature of ["teren zamknięty", "3 pokoje", "miejsce postojowe", "monitoring"]) {
    assert.equal(sanitizeStreetCandidate(feature), null);
    assert.deepEqual(
      resolveCataloguedWarsawListingAddress({
        city: "Warszawa",
        addressText: `${feature}, Tarchomin, Warszawa`,
        description: "Garaż, winda, monitoring, Warszawa Tarchomin ul. Strumykowa.",
      }),
      { street: "Strumykowa", district: undefined },
    );
  }
});

test("uses Osiedle Begonii as street and neighborhood evidence", () => {
  const input = {
    city: "Warszawa",
    description: 'Mieszkanie znajduje się w ogrodzonym "Osiedlu Begonii" na Marysinie Wawerskim.',
  };
  assert.deepEqual(resolveCataloguedWarsawListingAddress(input), {
    street: "Begonii",
    district: "Wawer",
    neighborhood: "Marysin Wawerski",
  });
  assert.equal(
    resolveCataloguedWarsawListingAddress({ ...input, addressText: "ul. Begonii 5A, Warszawa" })
      ?.street,
    "Begonii 5A",
  );
  assert.equal(
    resolveCataloguedWarsawListingAddress({
      city: "Warszawa",
      description: "Mieszkanie w pobliżu Osiedla Begonii. Szkoła przy ul. Starego Doktora.",
    }),
    undefined,
  );
});

test("preserves a confirmed numbered address and avoids ambiguous streets from the body", () => {
  assert.equal(
    resolveCataloguedWarsawListingAddress({
      city: "Warszawa",
      addressText: "Korkowa 161A, Warszawa",
      description: "Przystanek przy ul. Strumykowej.",
    })?.street,
    "Korkowa 161A",
  );
  assert.equal(
    resolveCataloguedWarsawListingAddress({
      city: "Warszawa",
      description: "Ul. Korkowa 1. Ul. Strumykowa 2.",
    }),
    undefined,
  );
  assert.equal(
    resolveCataloguedWarsawListingAddress({
      city: "Warszawa",
      description: "Ul. Strumykowa 1. Ul. Strumykowa 2.",
    })?.street,
    "Strumykowa",
  );
});

test("ignores an office address and a description street inconsistent with the offer district", () => {
  for (const [description, district] of [
    ["Adres biura nieruchomości, Warszawa al. Jerozolimskie 157.", "Ochota"],
    ["Adres al. Jerozolimskie 157 zapewnia dogodny dojazd.", "Praga-Południe"],
  ]) {
    assert.equal(
      resolveCataloguedWarsawListingAddress({
        city: "Warszawa",
        district,
        addressText: "3 pokoje, Warszawa",
        description,
      }),
      undefined,
    );
  }
});

test("Gratka resolves a real street before offering its address to the geocoder", async () => {
  const product = {
    "@type": "Apartment",
    name: "Mieszkanie na sprzedaż, Tarchomin, Strumykowa",
    description: "Winda, teren zamknięty, monitoring, Warszawa Tarchomin ul. Strumykowa.",
    address: { addressLocality: "Warszawa", streetAddress: "teren zamknięty" },
  };
  const result = await new GratkaParser().parse({
    url: "https://gratka.pl/nieruchomosci/mieszkanie/ob/123456",
    statusCode: 200,
    html: `<script type="application/ld+json">${JSON.stringify(product)}</script>`,
  });
  assert.equal(result.street, "Strumykowa");
  assert.equal(result.addressText, "Strumykowa, Tarchomin, Warszawa");
});

test("Otodom uses a Warsaw property's street without promoting the office address", async () => {
  const parser = new OtodomParser();
  for (const [streetAddress, expected] of [
    ["Bukowińska", "Bukowińska"],
    [undefined, undefined],
  ] as const) {
    const data = {
      "@type": "Product",
      name: "Mieszkanie na Mokotowie",
      description: "Zapraszamy na prezentację. Spółka z siedzibą w Warszawie przy ul. Przejazd 4.",
      address: { addressLocality: "Warszawa", streetAddress },
    };
    const parsed = await parser.parse({
      url: "https://www.otodom.pl/pl/oferta/test-ID4street",
      statusCode: 200,
      html: `<script type="application/ld+json">${JSON.stringify(data)}</script>`,
    });
    assert.equal(parsed.street, expected);
  }
});
