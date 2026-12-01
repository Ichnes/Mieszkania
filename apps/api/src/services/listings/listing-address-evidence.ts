import {
  findCataloguedWarsawStreet,
  matchesCataloguedWarsawStreetDistrict,
  normalizePolish,
  splitStreetAndBuilding,
} from "../geography/address-normalization";
import {
  extractStreetFromLocationTitle,
  inferWarsawDistrictFromAddressDescription,
  inferWarsawDistrictFromLocationTitle,
} from "./listing-title-location";
import { canonicalWarsawDistrict } from "../geography/warsaw-neighborhoods";

type ListingLocation = {
  city: string;
  title?: string | null;
  description?: string | null;
  addressText?: string | null;
  street?: string | null;
  district?: string | null;
};

const begonii = { street: "Begonii", district: "Wawer", neighborhood: "Marysin Wawerski" };
const streetMarker = /\b(?:ul\.|ulic[aeęyą]|al\.|alej[aeięą]|pl\.|placu?)\s+/giu;
const nearbyContext =
  /\b(?:w poblizu|w sasiedztwie|niedaleko|blisko|odleglosc|dojazd|przystan\w*|szkol\w*|przedszkol\w*|sklep\w*|parking\w*|apte\w*|przychodni\w*)\b/;
const contactAddress =
  /\b(?:siedzib[ay]|adres biura|biur[oa]\s+(?:sprzedazy|nieruchomosci)|administracja\s+(?:osiedla|budynku))\b/;

export function resolveCataloguedWarsawListingAddress(
  input: ListingLocation,
): { street: string; district?: string; neighborhood?: string } | undefined {
  if (normalizePolish(input.city) !== "warszawa") return undefined;
  const suppliedStreet =
    findCataloguedWarsawStreet(input.addressText?.split(",", 1)[0]) ??
    findCataloguedWarsawStreet(input.street);
  const title = input.title ?? "";
  const titleStreet = findCataloguedWarsawStreet(
    extractStreetFromLocationTitle(title, input.district ?? undefined, input.city),
  );
  const explicitDistrict = inferWarsawDistrictFromAddressDescription(input.description);
  const expectedDistrict =
    explicitDistrict ??
    inferWarsawDistrictFromLocationTitle(title) ??
    canonicalWarsawDistrict(input.district);
  const descriptionStreet =
    !suppliedStreet || explicitDistrict || !splitStreetAndBuilding(suppliedStreet)?.building
      ? findStreetInDescription(input.description, expectedDistrict)
      : undefined;
  const sameStreetNumber =
    suppliedStreet &&
    descriptionStreet &&
    streetName(suppliedStreet) === streetName(descriptionStreet) &&
    splitStreetAndBuilding(descriptionStreet)?.building
      ? descriptionStreet
      : undefined;
  const street =
    (explicitDistrict ? descriptionStreet : undefined) ??
    (suppliedStreet && splitStreetAndBuilding(suppliedStreet)?.building
      ? suppliedStreet
      : undefined) ??
    sameStreetNumber ??
    suppliedStreet ??
    titleStreet ??
    descriptionStreet;

  const estate = [title, input.description ?? ""]
    .map(normalizePolish)
    .some((text) =>
      [...text.matchAll(/\bosiedl(?:e|a|u)\s+begonii\b/g)].some(
        (match) => !nearbyContext.test(textBeforeLocation(text, match.index)),
      ),
    );
  if (estate && (!street || streetName(street) === "begonii")) {
    return { ...begonii, street: street ?? begonii.street };
  }
  return street ? { street, district: explicitDistrict } : undefined;
}

function findStreetInDescription(description: string | null | undefined, district?: string) {
  if (!description) return undefined;
  const candidates = new Map<string, Set<string>>();
  for (const marker of description.matchAll(streetMarker)) {
    const before = normalizePolish(textBeforeLocation(description, marker.index));
    const paragraph =
      normalizePolish(description.slice(Math.max(0, marker.index - 125), marker.index))
        .split(/[.!?;\n]/)
        .at(-1) ?? "";
    if (nearbyContext.test(before) || contactAddress.test(paragraph)) continue;
    const words = description
      .slice(marker.index + marker[0].length, marker.index + marker[0].length + 100)
      .split(/[,;!?\n]/, 1)[0]
      .trim()
      .split(/\s+/)
      .slice(0, 8);
    for (let size = words.length; size > 0; size--) {
      const street = findCataloguedWarsawStreet(words.slice(0, size).join(" "));
      if (!street) continue;
      if (!matchesCataloguedWarsawStreetDistrict(street, district)) break;
      const name = streetName(street);
      const addresses = candidates.get(name) ?? new Set<string>();
      addresses.add(street);
      candidates.set(name, addresses);
      break;
    }
  }
  if (candidates.size !== 1) return undefined;
  const addresses = [...(candidates.values().next().value ?? [])];
  const numbered = addresses.filter((street) => splitStreetAndBuilding(street)?.building);
  return numbered.length === 1 ? numbered[0] : splitStreetAndBuilding(addresses[0])?.name;
}

function streetName(street: string) {
  return normalizePolish(splitStreetAndBuilding(street)?.name ?? street);
}

function textBeforeLocation(text: string, index: number) {
  // Keep the address clause separate from an earlier list of amenities.
  return (
    text
      .slice(Math.max(0, index - 80), index)
      .split(/[,.!?;\n]/)
      .at(-1) ?? ""
  );
}
