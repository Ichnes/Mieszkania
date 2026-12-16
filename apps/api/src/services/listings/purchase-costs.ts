import { extractParkingSpaceCount } from "./parking-count";
import { hasNoAssignedParking } from "./parking-availability";

export type PurchaseCosts = {
  parkingCount?: number;
  parkingUnitPrice?: number;
  garage?: number;
  storage?: number;
  garden?: number;
  garageAndStorage?: number;
  garageIncluded?: boolean;
  storageIncluded?: boolean;
  optionalExtras?: string[];
  warnings?: string[];
};

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[łŁ]/g, "l")
    .toLowerCase();
}

export function readPriceQuotes(description: string) {
  const text = normalize(description);
  const amount = "(\\d{1,3}(?:[ .\\u00a0]\\d{3})+|\\d{4,8})(?:,(\\d{2}))?\\s*(?:zl|pln)\\b";
  const totals = (label: string) =>
    new Set(
      [...text.matchAll(new RegExp(`${label}\\s*[:=–—-]?\\s*${amount}`, "g"))].map(
        ([, whole, cents]) => Number(whole.replace(/[\s.]/g, "")) + Number(cents ?? 0) / 100,
      ),
    );
  const apartment = totals(
    "\\b(?:cena (?:samego )?(?:mieszkania|apartamentu|lokalu)(?:\\s*\\(\\d{1,3}(?:[.,]\\d{1,2})?\\s*m[2²]\\)|\\s+z pelnym wyposazeniem)?|cena\\s*:\\s*mieszkanie|(?:mieszkanie|apartament|lokal)\\s*:)",
  );
  const bundle = totals(
    "\\b(?:(?:laczna|calkowita) cena|cena (?:laczna|calkowita))(?:\\s+(?:zakupu|za (?:pelny )?pakiet))?(?:\\s+z\\s+(?:jednym\\s+)?miejscem postojowym)?",
  );
  return {
    apartment: apartment.size === 1 ? [...apartment][0] : undefined,
    bundle: bundle.size === 1 ? [...bundle][0] : undefined,
  };
}

function sumPurchaseCosts(costs: PurchaseCosts) {
  return (
    (costs.garageAndStorage ?? (costs.garage ?? 0) + (costs.storage ?? 0)) + (costs.garden ?? 0)
  );
}

export function apartmentPriceFromBundle(price: number | undefined, description: string) {
  if (price == null) return price;
  const { apartment: base, bundle } = readPriceQuotes(description);
  if (base === undefined || bundle !== price || base >= price) return price;
  const costs = parsePurchaseCosts(description, true, base);
  return Math.abs(base + sumPurchaseCosts(costs) - price) < 0.01 ? base : price;
}

export function reconcileImportedSalePrice(price: number | undefined, description: string) {
  const { apartment } = readPriceQuotes(description);
  if (price != null && apartment != null && price < apartment / 2) {
    const extras = parsePurchaseCosts(description, true, apartment);
    if ([extras.garage, extras.storage, extras.garageAndStorage, extras.garden].includes(price)) {
      return apartment;
    }
  }
  return apartmentPriceFromBundle(price, description);
}
function amenities(text: string) {
  return {
    garage: /garaz\w*|miejsc\w*\s+(?:postojow\w*|parkingow\w*|w\s+garaz\w*|z\s+komork\w*)/.test(
      text,
    ),
    storage:
      /komor(?:k\w*|ek)|piwnic\w*|boks\w*\s+(?:rowerow|lokatorsk)\w*|box\w*\s+lokatorsk\w*/.test(
        text,
      ),
    garden: /ogrod(?:ek|ka|kiem|ku)\b/.test(text),
  };
}

export function extractAdditionalPurchaseCosts(
  description: string,
  apartmentPrice?: number,
): PurchaseCosts {
  const costs = parsePurchaseCosts(description, false, apartmentPrice);
  const extras = sumPurchaseCosts(costs);
  if (apartmentPrice && extras > 0) {
    const quotes = readPriceQuotes(description);
    if (
      quotes.apartment === apartmentPrice &&
      quotes.bundle !== undefined &&
      quotes.bundle >= apartmentPrice &&
      apartmentPrice + extras - quotes.bundle > 0.01
    ) {
      (costs.warnings ??= []).push(
        "Cena mieszkania i podane dopłaty przekraczają łączną cenę z opisu. Potwierdź kwotę pakietu.",
      );
    }
  }
  return costs;
}

function parsePurchaseCosts(
  description: string,
  includeOptional: boolean,
  apartmentPrice?: number,
): PurchaseCosts {
  let text = normalize(
    description
      .replace(/<[^>]*>/g, " ")
      .replace(/(?<=[\p{Ll}\d])(?=Możliwość dokupienia|Możliwość zakupu)/gu, " "),
  )
    .replace(
      /\b(miejsce garazowe|miejsce postojowe):\s*(\d{1,3}(?:[ .]\d{3})+)\s+(piwnica|komorka lokatorska)\s*:?\s*(\d{1,3}(?:[ .]\d{3})+)\s+(?=koszty utrzymania:)/g,
      "; $1: $2 zl; $3: $4 zl; ",
    )
    .replace(
      /^(\s*(?:miejsce garazowe|miejsce postojowe|piwnica|komorka lokatorska))\s*:?\s*(\d{1,3}(?:[ .]\d{3})+)[ \t]*$/gm,
      "; $1: $2 zl;",
    )
    .replace(/\bkoszty utrzymania\s*:/g, "; koszty utrzymania:")
    .replace(
      /,?\s*\n\s*[-–•]\s*(?=(?:miejsc\w* (?:postojow|parkingow)|komork\w* lokatorsk))/g,
      "; ",
    )
    .replace(/(?:\n\s*|,\s*-\s*)(?=cena\s*:\s*\d)/g, "; ")
    .replace(
      /(\d[\d .]*\s*(?:zl|pln))\s*[-–—]\s*(\d+ miejsca postojowe)\s+(?=lacznie\s*:)/g,
      "; $2 dodatkowo $1; ",
    )
    .replace(/\s+/g, " ")
    .replace(
      /\bdodatkowo platn\w*\s*:\s*[-–—]\s*([\d .,]+\s*(?:zl|pln))\s*[-–—]\s*(miejsce (?:postojowe|parkingowe)[^.!?;•]{0,80})/g,
      "; $2 dodatkowo $1; ",
    )
    .replace(
      /\b(miejsce (?:garazowe|postojowe|parkingowe)) i (piwnic\w*|komork\w* lokatorsk\w*)\s*\(?\s*dodatkowo platn\w* odpowiednio\s+([\d .,]+\s*(?:zl|pln))\s+i\s+/g,
      "; $1 dodatkowo $3; $2 dodatkowo ",
    )
    .replace(
      /\b(\d{1,2})\s*;\s*cena za parking podziemny\s*\(miejsce\)\s*:/g,
      "$1; $1 miejsca postojowe w garazu po ",
    )
    .replace(
      /(\b\d[\d .,]*\s*(?:zl|pln))\s+za miejsce i\s+([\d .,]+\s*(?:zl|pln))\s+za boks\b/g,
      "; miejsce postojowe dodatkowo $1; boks lokatorski dodatkowo $2",
    )
    .replace(
      /\b(mozliwosc zakupu (?:wolno stojacego )?garazu)[^!?;•]{0,125}\bwjazd przez szlaban,\s*dodatkowo platn\w*/g,
      "; $1 dodatkowo platny",
    )
    .replace(/\bpomieszczeni\w* gospodarcz\w*\s*,?\s*(?=dodatkowo platn)/g, "; komorka lokatorska ")
    .replace(/\bdodatkowo platn\w*\s*:\s*(?=komork\w*|piwnic\w*)/g, "; dodatkowo platne: ")
    .replace(
      /(\bkomork\w* lokatorsk\w*)\s*\(\d+(?:[.,]\d+)?\s*m\s*(?:kw\.?|²|2)\)\s*(?=\d)/g,
      "; $1: ",
    )
    .replace(
      /(\bmiejsce postojowe w garazu podziemnym\s*[-—–]\s*dodatkowo\s+)(\d{1,3} \d{3})(?=\s+(?:lokalizacja|okolica)\b|$)/g,
      "$1$2 zl",
    )
    .replace(
      /(\bdwa miejsca (?:postojowe|parkingowe)[^.!?;:]{0,60}):\s*[-–]\s*miejsce szersze niz standardowe\s*[-–]\s*([\d .]+\s*(?:zl|pln)),?\s*[-–]\s*miejsce standardowe\s*[-–]/g,
      "; miejsce parkingowe: $2; drugie miejsce parkingowe: ",
    )
    .replace(
      /\(dodatkowo platne ([\d .]+\s*(?:zl|pln))\)\s*:\s*-?\s*(?:murowana )?komorka lokatorska([^.;]{0,150}?)\s*[,–-]+\s*(?:dwa |trzy )?(?:prywatne )?miejsca postojowe/g,
      "; komorka lokatorska i miejsca postojowe dodatkowo $1; $2 miejsca postojowe",
    )
    .replace(/(\d)\s+z\s+l\b/g, "$1 zl")
    .replace(
      /((?:platn\w* dodatkowo|dodatkowo platn\w*)\s+)(\d{1,3}(?: \d{3})*),\s*00(?=\s*(?:[).;]|stan prawny\b|$))/g,
      "$1$2 zl",
    )
    .replace(/(dodatkowo platn\w*\s+)(\d{4,7}|\d{1,3} \d{3})(?=\s*(?:\)|za \d+\s*\)))/g, "$1$2 zl")
    .replace(/(piwnic\w* o powierzchni)\s*:\s*(?=\d)/g, "$1 ")
    .replace(
      /\b(miejsca|miejsc) (podziemn\w*|naziemn\w*)(?=\s*[-–—]\s*(?:w cenie|dodatkowo platn))/g,
      "$1 postojowe $2",
    )
    .replace(/\((\d{1,3}(?:[ .]\d{3})+,00)\)(?=[^.!?;]{0,75}dodatkowo platn)/g, "($1 zl)")
    .replace(/\blokatrosk/g, "lokatorsk")
    .replace(
      /\bmiejsce garazowe i komorka lokatorska wymaga(?:ja)? odrebnej oplaty w wysokosci (\d+ tys\.?) i (\d+ tys)/g,
      "miejsce garazowe dodatkowo $1; komorka lokatorska dodatkowo $2",
    )
    .replace(/\bschowek\s*:(?=\s*\d)/g, "komorka:")
    .replace(/\bplatn\w*\s+(\d{1,3}\.\d{3})(?=\.(?:\s|$))/g, "platne $1 zl")
    .replace(/\(obok miejsc\w* postojow\w*\)/g, "")
    .replace(/\bcena za (\d+) miejsca to(?=\s+\d)/g, "cena za $1 miejsca postojowe:")
    .replace(
      /dodatkowo platne\s*\(lacznie ([\d .,]+\s*(?:zl|pln))\)\s*:\s*-\s*(miejsce postojowe w garazu podziemnym)\s*-\s*(?:duza |mala )?(piwnica|komorka)/g,
      "$2 i $3 dodatkowo $1",
    )
    .replace(
      /\(dodatkowo platne\)\s+(miejsce w garazu podziemnym)(?=\s+\d)/g,
      "; $1 dodatkowo platne ",
    )
    .replace(
      /\b(dwa|trzy|cztery) miejsca naziemne(?=\s+\d)/g,
      "$1 miejsca parkingowe naziemne dodatkowo",
    )
    .replace(/(dodatkowo platn\w*\s+\d{1,3}[ .]\d{3})(?=\s*[);])/g, "$1 zl")
    .replace(/\b(\d+)\.\s+(?=pietrze)/g, "$1 ")
    .replace(
      /\bplus obligatoryjnie\s+(\d+\s*tys\.?\s*zl)\s+za\s+(\d+ miejsc\w* postojow\w* wraz z komork\w*)/g,
      "; $2 dodatkowo $1",
    )
    .replace(
      /\blaczny koszt (dwoch|trzech|czterech) miejsc\s*:/g,
      "laczny koszt $1 miejsc postojowych:",
    )
    .replace(
      /\b(miejsce (?:parkingowe|postojowe)) i (komorka(?: lokatorska)?) platne dodatkowo\s*\(odpowiednio\s+(\d+(?:[ .,]\d+)*\s*(?:tys\.?|zl|pln))\s+i\s+/g,
      "$1 dodatkowo $3; $2 dodatkowo ",
    )
    .replace(/\bpow\.\s*(?=\d)/g, "pow ")
    .replace(/\bok\./g, "ok")
    .replace(/!\)/g, ")")
    .replace(/(\d)\s*m\.(?=\s)/g, "$1 m");
  const result: PurchaseCosts = {};
  if (
    /\bdostepne\s+sa\s+\d+\s+miejsca\s+w\s+garazu[^.!?]{0,145}\bmniejsze\b[^.!?]{0,32}\bwieksze\b/.test(
      text,
    )
  ) {
    return {
      warnings: ["Opis podaje różne ceny miejsc i dodatków. Suma zależy od wybranych pozycji."],
    };
  }
  if (
    /\bkomorka lokatorska\s*:\s*[\d .,]+\s*(?:zl|pln)\s+pakiet\s*:\s*\d+\s+(?:sasiadujace\s+)?miejsca postojowe\s+i komork\w*\s+za\b/.test(
      text,
    )
  ) {
    return {
      warnings: [
        "Ogłoszenie podaje ceny osobnych dodatków oraz pakietu. Suma zależy od wybranego wariantu.",
      ],
    };
  }
  text = text.replace(
    /\b(?:garaz\w*|miejsce postojowe)[^;•.!?]{0,120}za dodatkowa oplata\s*\(\s*max[^)]*\bmax\b[^)]*\)/g,
    () => {
      (result.warnings ??= []).push(
        "Sprzedający podaje ceny maksymalne kilku dodatków. Potwierdź ich ceny dla tej oferty.",
      );
      return "";
    },
  );
  if (/dodatkowo platn\w*\s+\d{1,3}\.\d{4}\b/.test(text))
    result.warnings = [
      "Opis zawiera niejednoznaczny zapis kwoty dopłaty. Potwierdź cenę ze sprzedającym.",
    ];
  if (
    /zakup min\.?\s*1 miejsca jest obligatoryjny/.test(text) &&
    /miejsce parkingowe naziemne/.test(text) &&
    /miejsce parkingowe w garazu/.test(text)
  ) {
    return {
      warnings: [
        "Zakup co najmniej jednego miejsca jest obowiązkowy. W opisie są różne ceny miejsc naziemnych i w garażu.",
      ],
    };
  }
  if (/miejsce postojowe i komorka lokatorska\s*\(dodatkowo platne, do wyboru\)/.test(text)) {
    return {
      warnings: [
        "Sprzedający podaje kilka wariantów miejsca z komórką. Dopłata zależy od wyboru pakietu.",
      ],
    };
  }
  if (/brak obowiazku zakupu[^.!?;]{0,80}platformy parkingowe w cenie od/.test(text)) {
    result.warnings = ["Parking jest opcjonalny. Opis podaje ceny początkowe dla różnych miejsc."];
    text = text.replace(
      /platformy parkingowe w cenie od[^.!?;]*?(?:zl|pln)\s+oraz miejsca tradycyjne w cenie od[\d .,]+(?:zl|pln)/g,
      "",
    );
  }
  if (
    /cena niezaleznego miejsca postojowego/.test(text) &&
    /cena rodzinnego m-ca postojowego/.test(text)
  ) {
    result.warnings = [
      "Opis zawiera cennik różnych miejsc. Potwierdź wariant parkingu dla tego lokalu.",
    ];
    text = text.split(/cena m-ca postojowego|cena niezaleznego miejsca postojowego/, 1)[0];
  }
  if (/opcjonalnie miejsce[^.!?]{0,120}opcjonalnie komork/.test(text)) {
    result.warnings = ["Parking i komórka są opcjonalne. Koszt zależy od wybranych dodatków."];
    text = text.replace(
      /opcjonalnie (?:miejsce|komork\w*)[^.!?+]{0,100}?\(\s*[\d .,]+\s*(?:pln|zl)\s*\)/g,
      "",
    );
  }
  const catalog = text.search(/miejsce postojowe pojedyncze\s*:/);
  if (catalog >= 0 && /platforma niezalezna gorna/.test(text.slice(catalog))) {
    result.warnings = [
      "Opis zawiera cennik różnych miejsc. Potwierdź wariant parkingu dla tego lokalu.",
    ];
    text = text.slice(0, catalog);
  }
  if (
    /mozliwosc zakupu calosci lub wybranych elementow/.test(text) &&
    /\b(?:kazde|kazda)\b/.test(text)
  ) {
    return {
      warnings: [
        "Sprzedający dopuszcza zakup wybranych dodatków. Łączny koszt zależy od liczby wybranych miejsc i komórek.",
      ],
    };
  }
  if (/koszt miejsca postojowego rodzinnego/.test(text) && /tylko dla lokali/.test(text)) {
    return {
      warnings: [
        "Opis podaje cennik kilku wariantów miejsc postojowych. Potwierdź wariant i cenę dodatków dla tego mieszkania.",
      ],
    };
  }
  let previousEnd = 0;
  let previousAmountWasApartmentPrice = false;
  let seenApartmentPrice = false;
  let indoorParking: number | undefined;
  let otherParking: number | undefined;
  let secondParking: number | undefined;
  const optionalPrices = new Map<string, Set<number>>();
  const requiredPrices = new Map<string, Set<number>>();
  const includedInBundle = { garage: false, storage: false };
  const optionalLead =
    /\b(?:opcjonaln\w*|nieobowiazkow\w*|mozna dokupic|mozliwosc (?:dokupienia|zakupu|nabycia))\b(?!\s+(?:mieszkania|lokalu|na kredyt|bez zezwolenia))/;
  for (const match of text.matchAll(
    /(?<![\d.,])(\d{1,3}(?:,\d{3})+|\d{1,3}(?:[ .]\d{3})+|\d{1,7})(?:[,.](\d{1,2}))?\s*(tys(?:iecy|\.)?\b|k\b(?:\s*(?:pln|zl)\b)?|pln\b|zl(?:otych|ote|oty)?\b|,\s*-|(?=za\s+(?:jedno\s+)?miejsce\b|za jedno\s*\(zakup opcjonalny\b))/g,
  )) {
    const index = match.index!;
    const preceding = text.slice(Math.max(previousEnd, index - 400), index);
    const clauses = preceding.split(/[.!?](?!\d)|[•;|]/);
    let before = clauses.at(-1)!;
    if (
      /^\s*cena miejsca\s*:\s*$/.test(before) &&
      clauses.slice(0, -1).some((clause) => amenities(clause).garage)
    )
      before = "cena miejsca postojowego: ";
    before = before.replace(/\([^()]*\bprzy miejscach postojowych[^()]*\)\s*:\s*$/, ":");
    before = before.replace(/^.*?\bdo (?:mieszkania|nieruchomosci|lokalu) przynalez\w*\s+/, "");
    if (
      /^\s*(?:(?:oba\s+sa\s+)?dodatkowo\s+platn|(?:laczna )?cena za (?:oba|dwa) miejsca\b)/.test(
        before,
      ) &&
      clauses.length > 1
    ) {
      const previous = clauses.at(-2)!;
      if (amenities(previous).garage) before = previous + " " + before;
    }
    if (
      /mozliwosc\s+(?:za|do)?kup\w*\s+drugiego\s+miejsca/.test(before) &&
      result.garage !== undefined
    )
      continue;
    const after = text.slice(index + match[0].length, index + match[0].length + 85);
    previousEnd = index + match[0].length;
    if (/\d[ .]\d{4,}$/u.test(text.slice(Math.max(0, index - 12), index) + match[1])) continue;
    // A total introduced after the apartment price already includes the named extras.
    const followedApartmentPrice = previousAmountWasApartmentPrice;
    const apartmentTotalWithExtras =
      seenApartmentPrice &&
      /^\s*[,():—–-]*\s*(?:lacznie|razem|laczna cena(?: zakupu)?|cena (?:calkowita|laczna))(?:\s*[:=—–-]|\s+z\b)/.test(
        before,
      );
    previousAmountWasApartmentPrice =
      /(?:\bcena\s+(?:(?:samego\s+)?(?:mieszkanie|mieszkania|apartamentu|lokalu|nieruchomosci)(?:\s*\(\d{1,3}(?:[.,]\d{1,2})?\s*m[2²]\))?|za\s+(?:mieszkanie|apartament|lokal))\s*[:=—–-]?|cena ofertowa\s*[:=—–-]|(?:^|\bcena\s*[:=—–-]?)\s*(?:mieszkanie|apartament|lokal)\s*[:=—–-]?)\s*$/.test(
        before,
      ) ||
      (/\bcena\s*[:=—–-]?\s*$/.test(before) &&
        /^\s*[(–—-]?\s*(?:mieszkanie|apartament|lokal)\b/.test(after));
    seenApartmentPrice ||= previousAmountWasApartmentPrice;
    if (apartmentTotalWithExtras || previousAmountWasApartmentPrice) continue;
    if (
      /\bcena z (?:miejsc\w* (?:postojow|parkingow)\w*|garaz\w*|komork\w*)\s*[:=–—-]?\s*$/.test(
        before,
      )
    )
      continue;
    const includedPrefix = before.match(/^(.*\bw\s+cenie)\s*[,;]\s*(.*)$/);
    if (includedPrefix && !/\bnie\s+(?:(?:jest|sa)\s+)?w\s+cenie$/.test(includedPrefix[1])) {
      const included = amenities(includedPrefix[1]);
      includedInBundle.garage ||= included.garage;
      includedInBundle.storage ||= included.storage;
      before = includedPrefix[2];
    }
    before = before.replace(/^.*?\(dodatkowo platn\w*\s+\d{1,3}\.\d{4}\)\s+oraz\s+/, "");
    if (/\bparking\s+(?:naziemny|podziemny)\s*:\s*$/.test(before)) {
      before = before.replace(
        /^.*\b(parking\s+(?:naziemny|podziemny))\s*:\s*$/,
        "miejsce postojowe $1:",
      );
    }
    const reverseLabel =
      /\+\s*$/.test(before) ||
      (followedApartmentPrice && /^\s*[-–—]\s*(?:mieszkanie|apartament|lokal)\s*$/.test(before))
        ? after.match(/^\s*(?:\(\s*|[-–—]\s*)([^).;!?•]{1,65})/)?.[1]
        : undefined;
    if (reverseLabel && Object.values(amenities(reverseLabel)).some(Boolean))
      before = reverseLabel + ":";
    const lead = optionalLead.exec(before);
    if (lead && /^.{0,75}:/.test(before.slice(lead.index))) {
      before = before.slice(lead.index);
    }
    const mentioned = amenities(before);
    if (/\bgaraz\s*:\s*$/.test(before)) mentioned.storage = false;
    if (
      /^(?:\s*za kazde miejsce postojowe\s+|\s*(?:oraz |i )?)(?:komorka lokatorska|piwnica)\b/.test(
        before,
      ) &&
      (/\b(?:polozon\w* w garazu|obok miejsca postojowego)\b/.test(before) ||
        /komorka lokatorska\s*:\s*$/.test(before))
    )
      mentioned.garage = false;
    if (/\bcena za (?:komork\w*|piwnic\w*)\s*:\s*$/.test(before)) mentioned.garage = false;
    if (/\bbrak\s+(?:komork\w*|piwnic\w*)/.test(before)) mentioned.storage = false;
    // A summary's unqualified "Cena:" is the apartment price. Earlier fields
    // (including "garaż: w cenie") must not make it an amenity surcharge.
    if (/\bcena\s*[:=]\s*$/.test(before) && /\bw\s+cenie\b/.test(before)) continue;
    // A price directly attached to the parking space is not a joint storage price.
    if (/\bprzy\s+miejscu\s+postojowym\s*\(?\s*(?:dodatkowo\s+platne)?\s*$/.test(before))
      mentioned.storage = false;
    if (!mentioned.garage && !mentioned.storage && !mentioned.garden) continue;
    if (/\b(?:cena laczna|laczna cena) nieruchomosci\b/.test(before)) continue;
    if (
      /\bcena\s*:\s*$/.test(before) &&
      (/\bmieszkanie gotowe do (?:zamieszkania|wprowadzenia)\b/.test(before) ||
        /\b\d+ pokoje?\b[^;!?]{0,140}\b(?:balkon|piwnica)\b/.test(before))
    )
      continue;
    if (/\bcena (?:calego )?pakietu\b/.test(before)) continue;
    if (
      /\b(?:laczna cena|cena laczna) zakupu\s+z\s+(?:jedn\w*\s+)?(?:miejscem|garazem|komorka)\b/.test(
        before,
      )
    )
      continue;
    if (/\b(?:osiedle|forma sprzedazy)\s*:[^.!?;:]{1,80}\bcena\s*:\s*$/.test(before)) continue;
    if (/\bmieszkanie\s*\(\s*\d+(?:[.,]\d+)?\s*m[2²]\s*\)\s*\+/.test(before)) continue;
    if (/\b(?:laczna cena|cena laczna) z (?:miejscem|garazem|komorka)\b/.test(before)) continue;
    if (/\blaczna kwota za (?:nieruchomosc|mieszkanie|apartament|lokal)\b/.test(before)) continue;
    if (
      /\b(?:mieszkanie|apartament|lokal)\s+\d+(?:[,.]\d+)?\s*m[²2]\s+z ogrodkiem\s*[-–—:]\s*$/.test(
        before,
      )
    )
      continue;
    if (/\bcena\s*[-–—]\s*$/.test(before) && /^\s*\+/.test(after)) continue;
    if (/\bcena\s+za\s+m[²2]\s*[:=—–-]?\s*$/.test(before)) continue;
    // A price for the apartment together with an amenity is the total, not a surcharge.
    const bundle = before.match(
      /\b(?:mieszkanie|mieszkania|apartament|apartamentu|lokal|lokalu|nieruchomosci)\s+(?:(?:(?:wraz|razem|lacznie)\s+)?z|\+|i|oraz)\s+([^;.!?]+)\s*[:=—–-]?\s*$/,
    );
    const totalPrice =
      /\b(?:mieszkanie|mieszkania|apartament|apartamentu|lokal|lokalu)\b/.test(before) &&
      /(?:cena\s+(?:laczna|calkowita|za\s+calosc)|(?:laczna|calkowita)\s+cena|(?:razem|lacznie)\s+za\s+(?:calosc|mieszkanie|apartament|lokal))\b/.test(
        before,
      );
    if ((bundle && !/dodatkow|platn|dokup|kosztuje/.test(bundle[1])) || totalPrice) {
      const included = amenities(bundle?.[1] ?? before);
      includedInBundle.garage ||= included.garage;
      includedInBundle.storage ||= included.storage;
      continue;
    }
    if (
      !/dodatkow|platn|cen[ayie]|kosztuje|dokup|zakup obligator|obligatoryjn\w* zakup|w kwocie|oplata wynosi\s*$|\b(?:za|po)\s*$|\+\s*$|\b\d{1,2}\s*[x×]\s*$|\(\s*$/.test(
        before,
      ) &&
      !/(?:gara[zż]\w*|miejsc\w* (?:postojow\w*|parkingow\w*|w gara\w*)|komork\w* lokatorsk\w*|piwnic\w*)[^;:!?•]{0,85}[:=–—-]\s*$/.test(
        before,
      ) &&
      !/(?:garaz\w*(?:\s+podziemn\w*)?|miejsc\w*\s+(?:postojow\w*|parkingow\w*)(?:\s+przed\s+budynkiem)?|piwnic\w*|komork\w*(?:\s+lokatorsk\w*)?|ogrod\w*)\s*[:—–-]?\s*$/.test(
        before,
      ) &&
      !/^[^.!?]{0,50}obligatoryjn\w*\s+(?:zakup|nabyci)/.test(after)
    )
      continue;
    if (
      /^\s*(?:\/\s*(?:mies|msc|rok|kwartal|m[2²])|miesiecznie\b|rocznie|kwartalnie|za\s+(?:miesiac|rok|kwartal))/.test(
        after,
      ) ||
      /wynaj\w*|czynsz|dzierzaw\w*/.test(before)
    )
      continue;
    const baseAmount = Number(`${match[1].replace(/[ ,.]/g, "")}.${match[2] ?? "0"}`);
    if (/tys/.test(match[3]) && baseAmount > 1000000) {
      (result.warnings ??= []).push(
        `Dopłata „${match[1]} tys.” ma niejednoznaczną kwotę. Potwierdź ją ze sprzedającym; nie doliczono jej do ceny zakupu.`,
      );
      continue;
    }
    // Full zł amounts followed by a redundant "tys." are a common listing typo.
    const amount = baseAmount * (/^(?:tys|k\b)/.test(match[3]) && baseAmount < 1000 ? 1000 : 1);
    if (!Number.isFinite(amount) || amount < 1000) continue;
    if (apartmentPrice && amount >= Math.max(250000, apartmentPrice * 0.75) && !includeOptional) {
      if (
        /\bcena\s*[:=—–-]?\s*$/.test(before) ||
        /\b(?:obejmuje|za calosc|wliczon\w* w cen[ae])\b/.test(before + after)
      )
        continue;
      (result.warnings ??= []).push(
        "Kwota przypisana do dodatku jest zbliżona do ceny mieszkania. Potwierdź, czego dotyczy.",
      );
      continue;
    }
    const kind = mentioned.garage
      ? mentioned.storage
        ? "parking i komórka"
        : "parking lub garaż"
      : mentioned.storage
        ? "komórka lub piwnica"
        : "ogródek";
    const tail = after.replace(/^\s*(?:[.]?\s*(?:zl|pln)\b)?\s*/, "");
    const optionalPerSpace = /^\s*za jedno(?: miejsce)?\s*\(zakup opcjonalny\b/.test(tail);
    const perSpace =
      optionalPerSpace ||
      /^\s*(?:za\s+(?:jedno\s+)?miejsce|(?:za\s+)?kazde|\/\s*(?:miejsce|szt))\b/.test(tail);
    const optionalSection =
      text
        .slice(Math.max(0, index - 360), index)
        .split(/[!?]|\.(?!\d)/)
        .at(-1) ?? "";
    const continuesAddOnList =
      /^\s*\)?\s*(?:brutto\s*)?[,•]?\s*(?:oraz |i )?(?:(?:pierwsze|drugie|trzecie|kolejne)\s+)?(?:miejsc\w*|garaz\w*|komork\w*|piwnic\w*)\b/.test(
        before,
      );
    const optionalBefore =
      Boolean(lead) ||
      optionalLead.test(before) ||
      (continuesAddOnList && optionalLead.test(optionalSection)) ||
      (mentioned.storage &&
        /\bcena (?:komorki|piwnicy)\b/.test(before) &&
        /\bmozliwosc\s+(?:zakupu|dokupienia)\b[^.!?;]{0,100}\b(?:komork\w*|piwnic\w*)\b/.test(
          clauses.at(-2) ?? "",
        ));
    const optionalAfter =
      /^[),\s]*\(?\s*(?:opcjonaln\w*|nieobowiazkow\w*|zakup\s+(?:nie jest (?:obligatoryjn|obowiazkow)|nieobligatoryjn|nieobowiazkow)\w*)\b/.test(
        tail,
      ) || /^\s*\)?\s*\.\s*zakup nie jest (?:obligatoryjn|obowiazkow)\w*\b/.test(tail);
    const required =
      /\b(?:zakup (?:jest )?(?:obligatoryjn|obowiazkow)\w*|(?:obligatoryjn|obowiazkow)\w* (?:zakup|przy zakupie))\b/.test(
        before,
      ) || /^\s*\(?\s*(?:zakup (?:jest )?)?(?:obligatoryjn|obowiazkow)\w*\b/.test(after);
    if (required) {
      if (!requiredPrices.has(kind)) requiredPrices.set(kind, new Set());
      requiredPrices.get(kind)!.add(amount);
    }
    if (
      !includeOptional &&
      !required &&
      (optionalPrices.get(kind)?.has(amount) || optionalBefore || optionalAfter || optionalPerSpace)
    ) {
      if (optionalPrices.get(kind)?.has(amount)) continue;
      if (!optionalPrices.has(kind)) optionalPrices.set(kind, new Set());
      optionalPrices.get(kind)!.add(amount);
      const price = new Intl.NumberFormat("pl-PL").format(amount);
      (result.optionalExtras ??= []).push(
        perSpace && kind === "parking lub garaż"
          ? `Opcjonalne miejsce postojowe kosztuje ${price} zł za sztukę.`
          : `Cena opcjonalnego dodatku (${kind}) to ${price} zł.`,
      );
      continue;
    }
    if (mentioned.garage && mentioned.storage) result.garageAndStorage = amount;
    else if (mentioned.garage) {
      const multiplier = before.match(/\b(\d{1,2})\s*[x×]\s*$/);
      const statedCount = multiplier ? Number(multiplier[1]) : extractParkingSpaceCount(before);
      const count =
        statedCount ?? (amount === result.parkingUnitPrice ? result.parkingCount : undefined);
      const bySpace =
        Boolean(multiplier) ||
        /\b(?:po|kazde w cenie)\s*$/.test(before) ||
        /^\s*(?:za\s+(?:jedno\s+)?miejsce|(?:za\s+)?kazde|\/\s*(?:miejsce|szt))/i.test(after);
      const parkingAmount = amount * (bySpace ? (count ?? 1) : 1);
      if (
        bySpace &&
        result.parkingUnitPrice === amount &&
        result.garage === parkingAmount &&
        !statedCount
      )
        continue;
      if (count && bySpace) {
        result.parkingCount = count;
        result.parkingUnitPrice = amount;
      }
      if (/\bboks garazowy\s*[-–—:]\s*$/.test(before) && indoorParking !== undefined)
        secondParking = parkingAmount;
      else if (/garaz\w*|podziemn\w*/.test(before)) indoorParking = parkingAmount;
      else if (/^\s*drugie miejsce (?:parkingowe|postojowe)\s*:/.test(before))
        secondParking = parkingAmount;
      else if (parkingAmount !== indoorParking || /naziemn|zewnetrz|przed budynkiem/.test(before))
        otherParking = parkingAmount;
      result.garage = (indoorParking ?? 0) + (otherParking ?? 0) + (secondParking ?? 0);
    } else if (mentioned.storage) {
      const boxes = /^\s*\/\s*boks/.test(after)
        ? Number(before.match(/\b(\d{1,2}) boksow rowerowych/)?.[1])
        : 0;
      result.storage = amount * (boxes || 1);
    } else result.garden = amount;
  }
  if (/\b(?:dodatkowo platn\w*|platn\w* dodatkowo)\s+\d{1,3}[ .]\d{4}\b/.test(text)) {
    (result.warnings ??= []).push(
      "Opis zawiera niejednoznaczny zapis kwoty dopłaty. Potwierdź cenę ze sprzedającym.",
    );
  }
  if (/\b(?:obowiazkow\w*|obligatoryjn\w*) przy zakupie\s*\(cena do ustalenia\)/.test(text)) {
    (result.warnings ??= []).push("Zakup dodatku jest obowiązkowy. Kwota wymaga ustalenia.");
  }
  const wasOptional = (kind: string, amount?: number) =>
    amount !== undefined &&
    optionalPrices.get(kind)?.has(amount) &&
    !requiredPrices.get(kind)?.has(amount);
  if (wasOptional("parking lub garaż", indoorParking)) indoorParking = undefined;
  if (wasOptional("parking lub garaż", otherParking)) otherParking = undefined;
  if (wasOptional("parking lub garaż", secondParking)) secondParking = undefined;
  if (result.garage !== undefined) {
    const garage = (indoorParking ?? 0) + (otherParking ?? 0) + (secondParking ?? 0);
    if (garage) result.garage = garage;
    else delete result.garage;
  }
  if (wasOptional("komórka lub piwnica", result.storage)) delete result.storage;
  if (wasOptional("parking i komórka", result.garageAndStorage)) delete result.garageAndStorage;
  if (
    result.parkingCount &&
    result.parkingUnitPrice &&
    result.garage !== result.parkingCount * result.parkingUnitPrice
  ) {
    delete result.parkingCount;
    delete result.parkingUnitPrice;
  }
  for (const clause of text.split(/[.!?](?!\d)/)) {
    for (const match of clause.matchAll(/w\s+cenie\b/g)) {
      const before = clause.slice(0, match.index);
      const after = clause.slice(match.index! + match[0].length);
      if (
        /nie\s+(?:(?:jest|sa|wchodzi|wchodza)\s+)?$/.test(before) ||
        /^\s*[:\-]?\s*\*{0,2}\s*\d/.test(after)
      )
        continue;
      const mentioned = amenities(
        `${before} ${after.split(/\bmozliwosc (?:dokupienia|zakupu)\b/, 1)[0]}`,
      );
      if (
        mentioned.garage &&
        !optionalPrices.has("parking lub garaż") &&
        !optionalPrices.has("parking i komórka") &&
        result.garage === undefined &&
        result.garageAndStorage === undefined
      )
        result.garageIncluded = true;
      if (
        mentioned.storage &&
        !optionalPrices.has("komórka lub piwnica") &&
        !optionalPrices.has("parking i komórka") &&
        result.storage === undefined &&
        result.garageAndStorage === undefined
      )
        result.storageIncluded = true;
    }
  }
  if (result.garageAndStorage !== undefined) {
    delete result.garage;
    delete result.storage;
  }
  // Explicit surcharges remain authoritative regardless of where a package total appears.
  if (
    includedInBundle.garage &&
    !optionalPrices.has("parking lub garaż") &&
    !optionalPrices.has("parking i komórka") &&
    result.garage === undefined &&
    result.garageAndStorage === undefined
  )
    result.garageIncluded = true;
  if (
    includedInBundle.storage &&
    !optionalPrices.has("komórka lub piwnica") &&
    !optionalPrices.has("parking i komórka") &&
    result.storage === undefined &&
    result.garageAndStorage === undefined
  )
    result.storageIncluded = true;
  if (hasNoAssignedParking(description)) {
    delete result.garage;
    delete result.garageIncluded;
    delete result.garageAndStorage;
    delete result.parkingCount;
    delete result.parkingUnitPrice;
  }
  return result;
}
