import { cleanPortalDescription, decodeListingText } from "./listing-text";
import {
  isNonAddressPhrase,
  hasWarsawStreetCatalog,
  normalizePolish,
  sanitizeStreetCandidate,
  normalizeWarsawStreetCandidate,
} from "../geography/address-normalization";
import { inferWarsawDistrictFromAddressDescription } from "./listing-title-location";
import { resolveCataloguedWarsawListingAddress } from "./listing-address-evidence";
import { reconcileImportedSalePrice } from "./purchase-costs";
import type { ParsedListing } from "../../collectors/types";

export function enrichListingFromDescription(listing: ParsedListing): ParsedListing {
  const description = cleanListingDescription(listing.description);
  const floorFacts = inferBuildingDetails(description ?? "");
  const yearBuilt = listing.yearBuilt ?? inferConstructionYear(description);
  const explicitDistrict = inferWarsawDistrictFromAddressDescription(description);
  const verified = resolveCataloguedWarsawListingAddress({ ...listing, description });
  const district = verified?.district ?? explicitDistrict ?? listing.district;
  const neighborhood =
    verified?.neighborhood ??
    (explicitDistrict && explicitDistrict !== listing.district ? undefined : listing.neighborhood);
  const cataloguedCity = normalizePolish(listing.city) === "warszawa" && hasWarsawStreetCatalog();
  const streetFromTitle = sanitizeStreetCandidate(extractStreetFromTitle(listing.title));
  const cleanedSuppliedStreet = sanitizeStreetCandidate(listing.street) ?? undefined;
  const suppliedStreet = isPlausibleStreet(cleanedSuppliedStreet)
    ? cleanedSuppliedStreet
    : undefined;
  const street =
    verified?.street ??
    (cataloguedCity
      ? undefined
      : ((explicitDistrict
          ? normalizeWarsawStreetCandidate(extractStreet(description))
          : undefined) ??
        streetFromTitle ??
        suppliedStreet ??
        sanitizeStreetCandidate(extractStreet(description)) ??
        undefined));
  const shouldNormalizeAddress = Boolean(
    street &&
    (explicitDistrict || streetFromTitle || !suppliedStreet || suppliedStreet !== listing.street),
  );

  return {
    ...listing,
    title: decodeListingText(listing.title),
    description,
    priceAmount:
      description && listing.offerType === "sale"
        ? reconcileImportedSalePrice(listing.priceAmount, description)
        : listing.priceAmount,
    areaSqm: areaWithoutSeparateStorage(listing.areaSqm, description),
    street,
    district,
    neighborhood,
    // Portal address blocks occasionally contain a sentence mentioning a road.
    // Persist a compact address only from the verified street plus district/city.
    addressText:
      cataloguedCity || verified
        ? [street, neighborhood ?? district, listing.city].filter(Boolean).join(", ")
        : shouldNormalizeAddress
          ? [street, district, listing.city].filter(Boolean).join(", ")
          : listing.addressText,
    floor: listing.floor ?? floorFacts.floor,
    totalFloors: listing.totalFloors ?? floorFacts.totalFloors,
    yearBuilt,
  };
}

/**
 * Extracts only years explicitly tied to construction or completion of the
 * building. A bare "z 2020 roku" is deliberately ignored because it often
 * describes a renovation, furniture or an installation instead.
 */
export function inferConstructionYear(value?: string, currentYear = new Date().getFullYear()) {
  if (!value) return undefined;
  const text = normalize(cleanPortalDescription(decodeListingText(value))).replace(/\s+/g, " ");
  const year = "((?:18|19|20)\\d{2})";
  const approximate = "(?:(?:ok\\.?|okolo|circa)\\s+)?";
  const patterns = [
    new RegExp(`\\brok (?:oddania budynku|budowy budynku)\\s*[:–-]?\\s*${year}\\b`),
    new RegExp(`\\b(?:budynek|blok) (?:zostal )?oddany w ${year} (?:roku|r\\.)`),
    new RegExp(`\\b(?:budynku|budynek|wiezowcu|blok) z ${year}(?= (?:roku|r\\.)|[,;.!]|$)`),
    new RegExp(`\\bbudynku (?:z winda,? oddanym do uzytkowania w|o \\d+ pietrach, z) ${year} roku`),
    new RegExp(`\\bbudynek [-–] \\d+ kondygnacyjny z ${year} (?:roku|r\\.)`),
    new RegExp(`\\bwybudowan\\w* z (?:tzw\\. )?cegly \\w+ w ${year} roku`),
    new RegExp(
      `\\b(?:rok|data)\\s+(?:budowy|wybudowania)\\s*[:,-]?\\s*${approximate}${year}(?=\\b|r\\.)`,
    ),
    new RegExp(
      `\\b(?:budyn|blok|kamienic|apartamentow|dom|osiedl|will|inwestyc)\\w*(?:\\s+\\w+){0,4}\\s+z\\s+${approximate}${year}\\s*(?:rok\\w*|r\\.)`,
    ),
    new RegExp(
      `\\b(?:budyn|blok|kamienic|apartamentow|dom|osiedl|will)\\w*(?:\\s+\\w+){0,4}\\s+z\\s+\\w+\\s+z\\s+${year}\\s*(?:rok\\w*|r\\.)`,
    ),
    new RegExp(
      `\\b(?:budyn|blok|kamienic|apartamentow|dom|osiedl|will)\\w*\\s+${year}\\s+rok\\w*\\s+budow\\w*`,
    ),
    new RegExp(
      `\\b(?:wybudowan|zbudowan|wzniesion|powstal)\\w*(?:\\s+\\w+){0,5}\\s+(?:w\\s+)?${year}\\s*(?:r\\.?|rok\\w*)?\\b`,
    ),
    new RegExp(
      `\\b(?:budyn|blok|kamienic|apartamentow|dom|osiedl|will|inwestyc)\\w*(?:\\s+\\w+){0,6}\\s+odd(?:an|ano|any|ana|ane)\\w*\\s+do\\s+(?:uzytku|uzytkowania)(?:\\s+\\w+){0,5}\\s+(?:w\\s+)?${year}\\b`,
    ),
    new RegExp(
      `\\b(?:termin\\s+)?zakonczeni\\w*\\s+(?:budowy|inwestycji)[^\\d]{0,50}(?:\\d{1,2}[.\\s/-]+){0,2}${year}\\s*(?:r\\.?|rok\\w*)?\\b`,
    ),
    new RegExp(
      `\\b(?:yearbuilt|buildingyear|build_year|construction_year|constructionyear)\\b\\D{0,30}${year}\\b`,
    ),
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && /remon|moderniz|renow|instalac|okn|elewac/.test(match[0])) continue;
    if (
      match?.[0].includes("zakonczeni") &&
      /\b(?:basen\w*|aquapark\w*|plywalni\w*|saun\w*|plac\w* zabaw)\b/.test(
        text.slice(Math.max(0, match.index! - 130), match.index),
      )
    )
      continue;
    const candidate = match?.[1] ? Number(match[1]) : undefined;
    if (candidate !== undefined && candidate >= 1800 && candidate <= currentYear + 1) {
      return candidate;
    }
  }
  return undefined;
}

export function inferStructuredConstructionYear(
  value: unknown,
  currentYear = new Date().getFullYear(),
): number | undefined {
  if (Array.isArray(value)) {
    for (const child of value) {
      const found = inferStructuredConstructionYear(child, currentYear);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  if (!value || typeof value !== "object") return undefined;

  for (const [key, child] of Object.entries(value)) {
    if (/^(?:yearBuilt|buildingYear|build_year|construction_year|constructionYear)$/i.test(key)) {
      const candidate = Number(child);
      if (Number.isInteger(candidate) && candidate >= 1800 && candidate <= currentYear + 1)
        return candidate;
    }
  }
  for (const child of Object.values(value)) {
    const found = inferStructuredConstructionYear(child, currentYear);
    if (found !== undefined) return found;
  }
  return undefined;
}

function extractStreetFromTitle(title: string) {
  const match = title.match(
    /(?:^|,)\s*((?:ul\.?|ulica|al\.?|aleja|pl\.?|plac)\s+[\p{L}0-9.' -]{2,80})\s*$/iu,
  );
  return match?.[1]?.trim();
}

function isPlausibleStreet(value?: string) {
  if (!value) return false;
  const words = value.trim().split(/\s+/).filter(Boolean);
  return (
    words.length > 0 &&
    words.length <= 7 &&
    value.length <= 70 &&
    !isNonAddressPhrase(value) &&
    !/\b(?:tramwaj|komunikacja|centrum|pozwala|dojazd|minut)\b/i.test(value)
  );
}

function extractStreet(description?: string) {
  if (!description) return undefined;
  const match = description.match(
    /\b(?:ul\.?|ulica|al\.?|aleja|pl\.?|plac)\s+([A-ZĄĆĘŁŃÓŚŹŻ][\p{L}0-9.' -]{1,70}?)(?=,|\.|;|\n|\s{2,}|\s+na\s+(?:\d|pierwsz|drug|trzec|czwart|piąt|szóst|ostatni)|$)/u,
  );
  return match?.[1]?.trim();
}

export function cleanListingDescription(value?: string) {
  if (!value) return value;

  return (
    decodeListingText(value)
      .replace(/\s*Zgłoś\s+błąd\s+lub\s+naruszenie\s+Drukuj\s+Udostępnij(?:\s|$)/gi, " ")
      .replace(/\r\n?/g, "\n")
      .replace(/[^\S\n]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim() || undefined
  );
}

export function statedApartmentArea(description: string) {
  const areas = new Set(
    [
      ...description.matchAll(
        /(?:\bmetraż\s*[:–-]|\bpowierzchni[aę]\s+(?:mieszkania|lokalu)\s*[:–-]?|\b(?:mieszkanie|lokal|apartament)\s+o\s+powierzchni(?:\s+użytkowej)?)\s*\(?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*m(?:²|2|kw)/giu,
      ),
    ].map((match) => Number(match[1].replace(",", "."))),
  );
  return areas.size === 1 ? [...areas][0] : undefined;
}

export function areaWithoutSeparateStorage(
  area: number | undefined,
  description: string | undefined,
) {
  if (!area || !description) return area;
  const flat = statedApartmentArea(description);
  if (!flat || flat >= area) return area;
  const text = normalize(description).replace(/\s+/g, " ");
  const combined = text.match(
    /\blaczna powierzchnia (?:obu pomieszczen|mieszkania i komorki(?: lokatorskiej)?)\s*(?:wynosi|:)\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*m(?:²|2|kw)(?![\p{L}\d])/u,
  )?.[1];
  const attached = text.match(
    /\bkomorka lokatorska(?:\s+o powierzchni|\s*:)\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*m(?:²|2|kw)(?![\p{L}\d])/u,
  )?.[1];
  if (!combined || !attached) return area;
  const total = Number(combined.replace(",", "."));
  const storage = Number(attached.replace(",", "."));
  return Math.abs(flat + storage - total) <= 0.05 &&
    (Math.abs(total - area) <= 0.05 || Math.trunc(total) === area)
    ? flat
    : area;
}

export function inferBuildingDetails(description: string) {
  const text = normalize(description).replace(/\s+/g, " ");
  const explicitFraction =
    text.match(
      /\b(?:pietr(?:o|ze)?|poziom)\s*[:,-]?\s*(parter|\d{1,2})\s*(?:\/|z)\s*(\d{1,2})\b/,
    ) ??
    text.match(/\b(\d{1,2})\s*\/\s*(\d{1,2})\.?\s*pietr(?:ze|o)\b/) ??
    text.match(/\b(?:na\s+)?(\d{1,2})\.?\s*pietr(?:ze|o)\s+(?:z|w)\s+(\d{1,2})\b/);
  const ordinalFloors: Array<[string, number]> = [
    ["pierwsz", 1],
    ["drug", 2],
    ["trzec", 3],
    ["czwart", 4],
    ["piat", 5],
    ["szost", 6],
    ["siodm", 7],
    ["osm", 8],
    ["dziewiat", 9],
    ["dziesiat", 10],
  ];
  const mentionsTopFloor =
    /\b(?:usytuowan\w*|polozon\w*|znajduj\w*\s+sie)\s+na\s+ostatnim\s+pietrze\b/.test(text);
  const hasGroundFloor = !mentionsTopFloor && hasApartmentGroundFloor(text);
  const labeledFloor = text.match(/\bpietro\s*:\s*(-?\d{1,2}|parter)\b/)?.[1];
  const floorFromLabel =
    labeledFloor === "parter" ? 0 : labeledFloor ? Number(labeledFloor) : undefined;
  const floorFromOrdinal = ordinalFloors.find(([stem]) =>
    new RegExp(`\\b${stem}\\w*\\s+pietr(?:ze|o)\\b`).test(text),
  )?.[1];
  const floorPair = text.match(/\b(\d{1,2})\.?\s+(?:i|oraz)\s+(\d{1,2})\.?\s+pietr(?:ze|o)\b/);
  const floorFromNumber =
    floorPair?.[1] ?? text.match(/\b(?:na\s+)?(\d{1,2})(?:\.|-\w+)?\s+pietr(?:ze|o)\b/)?.[1];
  const totalFloorWords: Array<[string, number]> = [
    ["jedno", 1],
    ["dwu", 2],
    ["trzy", 3],
    ["cztero", 4],
    ["piecio", 5],
    ["szescio", 6],
    ["siedmio", 7],
    ["osmio", 8],
    ["dziewiecio", 9],
    ["dziesiecio", 10],
  ];
  const totalFromWord = totalFloorWords.find(([prefix]) =>
    new RegExp(`\\b${prefix}pietrow\\w*(?:\\s+(?:blok|budyn)\\w*)?`).test(text),
  )?.[1];
  const totalFromNumber = text.match(/\b(\d{1,2})\s*[- ]?pietrow\w*(?:\s+(?:blok|budyn)\w*)?/)?.[1];
  const floorsInSentence = text.match(
    /\bpietrze\s+w\s+(\d{1,2})\s*[- ]?kondygnacyjn\w*\s+budyn\w*/,
  )?.[1];
  const ordinal = ordinalFloors.map(([stem]) => `${stem}\\w*`).join("|");
  const floorToken = `(\\d{1,2}\\.?|${ordinal})`;
  const lastFloorPattern = new RegExp(
    `\\bostatni\\w*\\s*[,(-]?\\s*${floorToken}\\s*\\)?\\s*pietr(?:ze|o)\\b|\\b${floorToken}\\s*(?:[,(-]\\s*)?(?:czyli\\s+)?ostatni\\w*\\s*\\)?\\s*pietr(?:ze|o)\\b|\\b${floorToken}\\s+pietr(?:ze|o)\\s*[,(-]\\s*(?:czyli\\s+)?ostatni\\w*\\b`,
    "g",
  );
  const lastFloorMatch = [...text.matchAll(lastFloorPattern)].find(
    (match) =>
      !/\bnie\s+(?:(?:jest|na|to|jednak)\s+){0,3}$/.test(
        text.slice(Math.max(0, match.index! - 40), match.index),
      ),
  );
  const lastFloorToken = lastFloorMatch?.slice(1).find(Boolean);
  const lastFloor = lastFloorToken
    ? /^\d/.test(lastFloorToken)
      ? Number.parseInt(lastFloorToken, 10)
      : ordinalFloors.find(([stem]) => lastFloorToken.startsWith(stem))?.[1]
    : undefined;
  const yearBuilt = inferConstructionYear(description);

  return {
    floor: explicitFraction
      ? explicitFraction[1] === "parter"
        ? 0
        : Number(explicitFraction[1])
      : (floorFromLabel ??
        lastFloor ??
        floorFromOrdinal ??
        (floorFromNumber ? Number(floorFromNumber) : hasGroundFloor ? 0 : undefined)),
    totalFloors: explicitFraction
      ? Number(explicitFraction[2])
      : (totalFromWord ??
        (totalFromNumber
          ? Number(totalFromNumber)
          : floorsInSentence
            ? Number(floorsInSentence)
            : lastFloor)),
    yearBuilt,
    ...(floorPair ? { occupiedFloors: [Number(floorPair[1]), Number(floorPair[2])] } : {}),
  };
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ł/g, "l");
}
import { hasApartmentGroundFloor } from "@mieszkania/shared";
