const normalizedTexts = new Map<string, string>();
let normalizedCharacters = 0;
export function normalizePolish(value: string) {
  const cached = normalizedTexts.get(value);
  if (cached !== undefined) return cached;
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[łŁ]/g, "l")
    .toLowerCase();
  const size = value.length + normalized.length;
  if (size <= 100_000) {
    while (
      normalizedTexts.size &&
      (normalizedTexts.size >= 2048 || normalizedCharacters + size > 2_000_000)
    ) {
      const oldest = normalizedTexts.keys().next().value!;
      normalizedCharacters -= oldest.length + normalizedTexts.get(oldest)!.length;
      normalizedTexts.delete(oldest);
    }
    normalizedTexts.set(value, normalized);
    normalizedCharacters += size;
  }
  return normalized;
}

export function normalizeStreetName(value?: string | null) {
  if (!value) {
    return null;
  }

  const normalized = normalizePolish(value)
    .replace(/\b(?:ul|ulica|al|aleja|aleje|os|osiedle|pl|plac)\.?\s+/g, " ")
    .replace(/\b(?:im|gen|dr|ks|sw|sw\.)\.?\s+/g, " ")
    .replace(/\d+[a-zA-Z\/-]*/g, " ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  return normalized.length > 1 ? normalized : null;
}

const streetNarrativeBoundary =
  /\s+(?=(?:(?:rozwiązuje|zapewnia|gwarantuje|oferuje|pozwala|wyróżnia|łączy|spełnia)\b|przedmiotem\s+(?:sprzedaży|oferty|najmu)\b|(?:mieszkanie|lokal|apartament|nieruchomość|dom|budynek|oferta)\s+(?:jest|znajduje|położon|usytuowan|składa|oferuje|stanowi|posiada)\w*\b|(?:znajduje|położon|usytuowan)\w*\s+(?:jest\s+)?(?:na|w)\b|(?:budynek|osiedle|nieruchomość|rozkład|lokalizacja|okolica)\b|(?:oferujemy|prezentujemy|zapraszamy|zapraszam|sprzedam|polecamy)\b|(?:na|do)\s+sprzedaży\b))/iu;

/** Removes prose accidentally captured after a street name by portal parsers. */
export function sanitizeStreetCandidate(value?: string | null) {
  const candidate = value
    ?.replace(/\s+/g, " ")
    .replace(/^(?:ul\.?|ulica|al\.?|aleja|aleje|pl\.?|plac)\s+/i, "")
    .trim();
  if (!candidate || /^(?:ul(?:ica)?\.?|\d+\s*m\.?)$/iu.test(candidate)) return null;

  const clause = (candidate.split(/[,;|\n>→]|&gt;|\s+[–—]\s+/, 1)[0]?.trim() ?? "").replace(
    /(\d+[a-z]?(?:[/-]\d+[a-z]?)?)\s+(?:na|w|we)\s+.*$/iu,
    "$1",
  );
  const locationBoundary =
    /\s+(?:na\s+(?:warszawsk\p{L}*|osiedlu\b|(?:Bemowie|Białołęce|Bielanach|Mokotowie|Ochocie|Pradze(?:[- ](?:Północ|Południe))?|Targówku|Ursynowie|Woli|Żoliborzu)(?!\p{L}))|w\s+(?:dzielnicy\b|Warszawie\b|(?:Rembertowie|Śródmieściu|Ursusie|Wawrze|Wesołej|Wilanowie|Włochach)(?!\p{L}))|we\s+Wrocławiu\b)/iu;
  const narrativeIndex = clause.search(
    new RegExp(
      `${streetNarrativeBoundary.source}|${locationBoundary.source}|\\s+(?:i\\s+\\p{L}+\\s+centrum biznesowego|stacja\\s+metra|metro|przystanek|\\d+\\s*min(?:ut)?\\b)`,
      "iu",
    ),
  );
  const street = (narrativeIndex >= 0 ? clause.slice(0, narrativeIndex) : clause)
    .replace(/\s+(?:oraz|i)\s+ul\.?$/iu, "")
    .replace(/[.:-]+$/, "")
    .trim();

  if (
    street.length < 2 ||
    street.length > 80 ||
    street.split(/\s+/).length > 8 ||
    isNonAddressPhrase(street)
  )
    return null;
  return street;
}

const knownWarsawStreetNames = new Map<string, string>(
  [
    "Batalionów Chłopskich",
    "Begonii",
    "Bokserska",
    "Czerska",
    "Chęcińska",
    "Chodakowska",
    "Dembego",
    "Długa",
    "Cylichowska",
    "Gagarina",
    "Głębocka",
    "Górczewska",
    "Gumińska",
    "Gwiaździsta",
    "Inflancka",
    "Modzelewskiego",
    "Nowy Świat",
    "Panamska",
    "Piwna",
    "Rydygiera",
    "Słomińskiego",
    "Strumykowa",
    "Szolc-Rogozińskiego",
    "Śląska",
    "Tajemna",
    "Warecka",
    "Złota",
  ].flatMap((street) => {
    const normalized = normalizeStreetName(street);
    return normalized ? [[normalized, street] as const] : [];
  }),
);

/** Extend canonical names with the actual local street database at startup/import. */
const importedStreetNames = new Map<string, string>();
const importedStreetForms = new Map<string, string | null>();
const importedStreetDistricts = new Map<string, Set<string>>();
const streetCatalogKey = (value: string) => normalizePolish(value).replace(/\s+/g, " ").trim();
export function registerWarsawStreetNames(
  streets: Iterable<string | { name: string; district?: string | null }>,
) {
  for (const street of streets) {
    const clean = sanitizeStreetCandidate(typeof street === "string" ? street : street.name);
    if (!clean) continue;
    const key = streetCatalogKey(clean);
    const form = canonicalStreetForm(key);
    importedStreetNames.set(key, clean);
    if (!importedStreetForms.has(form)) importedStreetForms.set(form, key);
    else if (importedStreetForms.get(form) !== key) importedStreetForms.set(form, null);
    if (typeof street !== "string" && street.district) {
      const districts = importedStreetDistricts.get(key) ?? new Set<string>();
      districts.add(normalizePolish(street.district));
      importedStreetDistricts.set(key, districts);
    }
  }
}

export function hasWarsawStreetCatalog() {
  return importedStreetNames.size > 0;
}

export function matchesCataloguedWarsawStreetDistrict(street: string, district?: string | null) {
  if (!district) return true;
  const name = splitStreetAndBuilding(street)?.name ?? street;
  const districts = importedStreetDistricts.get(streetCatalogKey(name));
  return !districts?.size || districts.has(normalizePolish(district));
}

const warsawDistrictNames = new Set([
  "bemowo",
  "bialoleka",
  "bielany",
  "mokotow",
  "ochota",
  "praga polnoc",
  "praga poludnie",
  "rembertow",
  "srodmiescie",
  "targowek",
  "ursus",
  "ursynow",
  "wawer",
  "wesola",
  "wilanow",
  "wlochy",
  "wola",
  "zoliborz",
]);

export function normalizeWarsawListingCity(
  city?: string | null,
  district?: string | null,
  locationText?: string | null,
) {
  const candidate = city?.trim() ?? "";
  const normalizedCity = normalizePolish(candidate);
  const normalizedDistrict = normalizePolish(district?.trim() ?? "");
  const normalizedLocation = normalizePolish(locationText ?? "");
  if (
    normalizedCity === "warszawa" ||
    warsawDistrictNames.has(normalizedDistrict) ||
    /(?:^|\s|,)warszawa(?:$|\s|,)/.test(normalizedLocation)
  ) {
    return "Warszawa";
  }
  return candidate;
}

export function normalizeWarsawStreetCandidate(value?: string | null) {
  const candidate = sanitizeStreetCandidate(value);
  if (!candidate) return null;
  const normalized = normalizeStreetName(candidate);
  if (!normalized || warsawDistrictNames.has(normalized) || isGarbageStreetCandidate(normalized))
    return null;
  return lookupWarsawStreet(candidate) ?? candidate;
}

export function findCataloguedWarsawStreet(value?: string | null) {
  const candidate = sanitizeStreetCandidate(value);
  return candidate ? lookupWarsawStreet(candidate) : null;
}

function lookupWarsawStreet(candidate: string) {
  // Match the entire catalog name before extracting a house number: 303 and
  // 1920 can belong to a street name, not a building.
  const catalogExact = importedStreetNames.get(streetCatalogKey(candidate));
  if (catalogExact) return catalogExact;
  const number = candidate.match(/\s+(\d+[a-z]?(?:[/-]\d+[a-z]?)?)$/iu)?.[1];
  const name = number ? candidate.slice(0, -(number.length + 1)) : candidate;
  const key = streetCatalogKey(name);
  const declinedKey = importedStreetForms.get(canonicalStreetForm(key));
  const catalogName =
    importedStreetNames.get(key) ??
    (declinedKey ? importedStreetNames.get(declinedKey) : undefined);
  if (catalogName) return number ? `${catalogName} ${number}` : catalogName;

  const normalized = normalizeStreetName(name);
  if (!normalized) return null;
  const known =
    knownWarsawStreetNames.get(normalized) ??
    [...knownWarsawStreetNames].find(
      ([entry]) => canonicalStreetForm(entry) === canonicalStreetForm(normalized),
    )?.[1];
  return known ? (number ? `${known} ${number}` : known) : null;
}

export function normalizeWarsawStreetAddress(value?: string | null) {
  const candidate = value?.split(",", 1)[0]?.trim();
  if (!candidate) return null;
  return normalizeWarsawStreetCandidate(candidate);
}

export function normalizeBuildingNumber(value?: string | null) {
  const number = value?.trim().toLowerCase().replace(/\s+/g, "");
  return number && /^\d+[a-z]?(?:[/-]\d+[a-z]?)?$/.test(number) ? number : null;
}

export function splitStreetAndBuilding(value: string) {
  const street = sanitizeStreetCandidate(value);
  if (!street) return null;
  if (importedStreetNames.has(streetCatalogKey(street))) return { name: street };
  const suffix = street.match(/\s+(\d+[a-z]?(?:[/-]\d+[a-z]?)?)$/iu);
  return suffix
    ? { name: street.slice(0, suffix.index), building: normalizeBuildingNumber(suffix[1]) }
    : { name: street };
}

export function sanitizeWarsawAddressText(
  value?: string | null,
  context?: { district?: string | null; neighborhood?: string | null; city?: string | null },
) {
  const candidate = value?.trim();
  if (!candidate) return null;
  const parts = candidate
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const firstPartIsLocation = [context?.neighborhood, context?.district]
    .filter(Boolean)
    .some((location) => sameNormalizedLocation(parts[0], location));
  const street = firstPartIsLocation ? null : normalizeWarsawStreetAddress(parts[0]);
  const fallbackLocation = context?.neighborhood ?? context?.district;
  const city = context?.city?.trim() || "Warszawa";
  if (!street) {
    const location = fallbackLocation?.trim();
    if (!location) return isNonAddressPhrase(parts[0]) ? city : candidate;
    return normalizePolish(location) === normalizePolish(city) ? city : `${location}, ${city}`;
  }

  const cleanedParts = [street];
  for (const part of parts.slice(1)) {
    if (normalizePolish(part) === normalizePolish(city)) continue;
    if (isNarrativeAddressPart(part)) break;
    cleanedParts.push(part);
  }
  cleanedParts.push(city);
  return Array.from(
    new Map(cleanedParts.map((part) => [normalizePolish(part), part])).values(),
  ).join(", ");
}

function sameNormalizedLocation(left?: string | null, right?: string | null) {
  const leftNormalized = normalizeStreetName(left);
  const rightNormalized = normalizeStreetName(right);
  if (!leftNormalized || !rightNormalized) return false;
  return (
    leftNormalized === rightNormalized ||
    leftNormalized.endsWith(` ${rightNormalized}`) ||
    rightNormalized.endsWith(` ${leftNormalized}`)
  );
}

function canonicalStreetForm(value: string) {
  return value
    .replace(/^(?:sw\.?|swietego|swietej)\s+/, "sw ")
    .replace(/iej\b/g, "a")
    .replace(/ej\b/g, "a");
}

function isNarrativeAddressPart(value: string) {
  const normalized = normalizePolish(value).replace(/\s+/g, " ").trim();
  return (
    /^[–—-]/.test(value.trim()) ||
    /\bprzedmiotem (?:sprzedazy|oferty|najmu)\b/.test(normalized) ||
    /\b(?:mieszkanie|lokal|apartament|nieruchomosc|dom|budynek|oferta) (?:jest|znajduje|polozon|usytuowan|sklada|oferuje|stanowi|posiada)/.test(
      normalized,
    ) ||
    /\b(?:oferujemy|prezentujemy|zapraszamy|zapraszam|sprzedam|polecamy)\b/.test(normalized) ||
    value.includes("!") ||
    value.length > 60 ||
    value.split(/\s+/).length > 6
  );
}

export function isKnownWarsawStreetCandidate(value?: string | null) {
  const normalized = normalizeStreetName(value);
  return Boolean(normalized && knownWarsawStreetNames.has(normalized));
}

export function isNonAddressPhrase(value: string) {
  const normalized = normalizePolish(value).trim();
  return (
    /^(?:(?:\d+\s*-?\s*)?pok(?:\.|oj(?:e|ow[ey]|i)\b)|teren\s+(?:zamkniet\w*|ogrodzon\w*)\b|(?:monitoring|winda|garaz|balkon|taras|komorka\s+lokatorska|miejsce\s+postojowe|osiedle\s+(?:zamkniet\w*|ogrodzon\w*))\b)/.test(
      normalized,
    ) ||
    /\b(?:biuro|czesci\s+posesji|(?:bez|brak|zero|0)\s*(?:pcc|prowizj\w*)|(?:pcc|vat)\s*\d*|opcja\s+wykonczenia)\b/.test(
      normalized,
    )
  );
}

function isGarbageStreetCandidate(normalized: string) {
  return (
    isNonAddressPhrase(normalized) ||
    normalized.includes("mieszkania na sprzedaz") ||
    normalized.includes("nieruchomosci") ||
    normalized.includes("wyjatkowe") ||
    normalized.includes("super lokalizacja") ||
    normalized.includes("bez dzielnicy") ||
    normalized.includes("przedmiotem sprzedazy") ||
    normalized.includes("mieszkanie znajduje") ||
    normalized.includes("nieruchomosc znajduje") ||
    normalized === "warszawa" ||
    normalized.length > 80
  );
}
